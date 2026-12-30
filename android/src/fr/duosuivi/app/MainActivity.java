package fr.duosuivi.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Affiche Duo, et relie son minuteur à celui d'Android. */
public class MainActivity extends Activity {
  static final int VERSION = 1;
  private static final String HOTE = "mehdidabboussi.github.io", ACCUEIL = "https://" + HOTE + "/duo/";
  private static final int CHOISIR = 1, ENREGISTRER = 2;
  private static WeakReference<MainActivity> ecran = new WeakReference<>(null);
  private WebView web;
  private ValueCallback<Uri[]> choix;
  private String aEcrire;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    ecran = new WeakReference<>(this);
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.fond));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    web.addJavascriptInterface(new Pont(), "DuoAndroid");
    web.setWebViewClient(new WebViewClient() {
      // Seul Duo s'ouvre ici ; tout autre lien part dans le navigateur.
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!r.isForMainFrame() || ("https".equals(u.getScheme()) && HOTE.equals(u.getHost()) && String.valueOf(u.getPath()).startsWith("/duo/") && !u.getPath().endsWith(".apk"))) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* aucun navigateur */ }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) v.loadDataWithBaseURL(ACCUEIL, "<meta name=viewport content='width=device-width'><meta name=color-scheme content='light dark'><body style='font:17px sans-serif;padding:35vh 28px;text-align:center'><p><b>Duo a besoin d'Internet pour sa première ouverture.</b></p><p>Ensuite, l'application marche sans réseau.</p><p><a href='" + ACCUEIL + "'>Réessayer</a></p>", "text/html", "utf-8", null);
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
        if (choix != null) choix.onReceiveValue(null);
        choix = c;
        try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), CHOISIR); return true; }
        catch (ActivityNotFoundException e) { choix = null; return false; }
      }
    });
    setContentView(web);
    if (b == null || web.restoreState(b) == null) web.loadUrl(ACCUEIL);
    gardeAllume();
  }

  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { moveTaskToBack(true); }

  @Override protected void onActivityResult(int demande, int resultat, Intent d) {
    Uri u = resultat == RESULT_OK && d != null ? d.getData() : null;
    if (demande == CHOISIR && choix != null) { choix.onReceiveValue(u == null ? null : new Uri[]{u}); choix = null; }
    if (demande == ENREGISTRER && u != null && aEcrire != null) {
      try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(aEcrire.getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { /* rien d'écrit */ }
      aEcrire = null;
    }
  }

  /** L'écran reste allumé pendant le minuteur, sauf si on verrouille soi-même. */
  private void gardeAllume() {
    Etat e = Minuteur.etat;
    if (e != null && !e.termine()) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  }

  /** Un bouton de la notification a été touché : l'application web suit. */
  static void previens(String json) {
    MainActivity a = ecran.get();
    if (a != null) a.runOnUiThread(() -> { a.web.evaluateJavascript("window.duoNatif&&duoNatif(" + JSONObject.quote(json) + ")", null); a.gardeAllume(); });
  }

  final class Pont {
    @JavascriptInterface public int version() { return VERSION; }
    @JavascriptInterface public String etat() { Etat e = Minuteur.etat; return e == null ? "" : e.j.toString(); }
    @JavascriptInterface public void lance(String json) {
      runOnUiThread(() -> {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 0);
        try { startForegroundService(new Intent(MainActivity.this, Minuteur.class).setAction(Minuteur.LANCE).putExtra("json", json)); } catch (RuntimeException e) { /* Android refuse en arrière-plan */ }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
      });
    }
    @JavascriptInterface public void arrete() { runOnUiThread(() -> { Minuteur.stoppe(MainActivity.this); getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }
    @JavascriptInterface public void enregistre(String nom, String texte) {
      runOnUiThread(() -> { aEcrire = texte; try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nom), ENREGISTRER); } catch (ActivityNotFoundException e) { aEcrire = null; } });
    }
  }
}
