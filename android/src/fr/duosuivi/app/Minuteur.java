package fr.duosuivi.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.SoundPool;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONException;

/** Tient le compte à rebours quand le téléphone est verrouillé : affichage, son et vibration. */
public class Minuteur extends Service {
  static final String LANCE = "lance", PLUS = "plus", PASSE = "passe", PAUSE = "pause";
  private static final String EN_COURS = "encours", FINI = "fini";
  static volatile Etat etat;

  private final Handler main = new Handler(Looper.getMainLooper());
  private final Runnable echeance = this::echeance;
  private NotificationManager avis;
  private PowerManager.WakeLock eveil;
  private SoundPool sons;
  private int sFin, sMarche;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public void onCreate() {
    avis = getSystemService(NotificationManager.class);
    // Le son et la vibration viennent du service : les notifications restent muettes.
    NotificationChannel a = new NotificationChannel(EN_COURS, "Compte à rebours", NotificationManager.IMPORTANCE_DEFAULT);
    NotificationChannel b = new NotificationChannel(FINI, "Fin du repos", NotificationManager.IMPORTANCE_HIGH);
    for (NotificationChannel c : new NotificationChannel[]{a, b}) {
      c.setSound(null, null); c.enableVibration(false); c.setShowBadge(false);
      c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); avis.createNotificationChannel(c);
    }
    eveil = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "duo:minuteur");
    eveil.setReferenceCounted(false);
    sons = new SoundPool.Builder().setMaxStreams(2).setAudioAttributes(ATTRIBUTS).build();
    sFin = sons.load(this, R.raw.fin, 1); sMarche = sons.load(this, R.raw.marche, 1);
  }

  private static final AudioAttributes ATTRIBUTS = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();

  @Override public int onStartCommand(Intent in, int drapeaux, int id) {
    String action = in == null ? null : in.getAction();
    try {
      if (LANCE.equals(action)) etat = new Etat(in.getStringExtra("json"));
      if (etat == null) { stopSelf(); return START_NOT_STICKY; }
      long n = System.currentTimeMillis();
      if (PLUS.equals(action)) etat.plus(15);
      if (PASSE.equals(action)) { if (etat.course()) etat.passe(n); else { etat.j.put("fini", true); } }
      if (PAUSE.equals(action) && etat.course()) etat.basculePause(n);
      if (!LANCE.equals(action)) MainActivity.previens(etat.j.toString());
      else avis.cancel(2);
    } catch (JSONException e) { stopSelf(); return START_NOT_STICKY; }
    if (Build.VERSION.SDK_INT >= 34) startForeground(1, enCours(), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(1, enCours());
    if (etat.termine()) { boolean course = etat.course(); arrete(0); if (course) avis.notify(2, fini()); } else prevois();
    return START_NOT_STICKY;
  }

  private void prevois() {
    main.removeCallbacks(echeance);
    if (etat.pause() > 0) { eveil.acquire(60 * 60 * 1000L); return; }
    long reste = Math.max(0, etat.fin() - System.currentTimeMillis());
    eveil.acquire(reste + 15000);
    main.postDelayed(echeance, reste);
  }

  private void echeance() {
    if (etat == null) return;
    try {
      String son = etat.avance(System.currentTimeMillis());
      if (son == null) { prevois(); return; }
      sonne(son);
      if (etat.termine()) { Notification f = fini(); arrete(2000); avis.notify(2, f); }
      else { avis.notify(1, enCours()); prevois(); }
    } catch (JSONException e) { arrete(0); }
  }

  /** Retire le compte à rebours, puis arrête le service une fois le son fini. */
  private void arrete(long delai) {
    main.removeCallbacks(echeance);
    stopForeground(STOP_FOREGROUND_REMOVE);
    main.postDelayed(() -> { if (etat == null || etat.termine()) stopSelf(); }, delai);
  }

  private void sonne(String genre) {
    AudioManager am = getSystemService(AudioManager.class);
    // La musique baisse une seconde, puis reprend son volume.
    AudioFocusRequest f = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(ATTRIBUTS).build();
    am.requestAudioFocus(f);
    sons.play("marche".equals(genre) ? sMarche : sFin, 1, 1, 1, 0, 1);
    main.postDelayed(() -> am.abandonAudioFocusRequest(f), 1200);
    Vibrator v = getSystemService(Vibrator.class);
    v.vibrate(VibrationEffect.createWaveform("marche".equals(genre) ? new long[]{0, 350} : new long[]{0, 220, 120, 220, 120, 220}, -1), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
  }

  private PendingIntent ouvre() {
    return PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
  }
  private Notification.Action bouton(String action, String texte) {
    return new Notification.Action.Builder((Icon) null, texte, PendingIntent.getService(this, action.hashCode(), new Intent(this, Minuteur.class).setAction(action), PendingIntent.FLAG_IMMUTABLE)).build();
  }

  private Notification enCours() {
    long reste = etat.pause() > 0 ? etat.pause() : Math.max(0, etat.fin() - System.currentTimeMillis());
    boolean pause = etat.pause() > 0;
    RemoteViews v = new RemoteViews(getPackageName(), R.layout.avis);
    v.setTextViewText(R.id.titre, pause ? "En pause" : etat.titre());
    v.setTextViewText(R.id.suite, pause ? etat.titre() : etat.ensuite());
    v.setViewVisibility(R.id.chrono, pause ? View.GONE : View.VISIBLE);
    v.setViewVisibility(R.id.fige, pause ? View.VISIBLE : View.GONE);
    long s = (reste + 999) / 1000;
    v.setTextViewText(R.id.fige, String.format("%d:%02d", s / 60, s % 60));
    v.setChronometer(R.id.chrono, SystemClock.elapsedRealtime() + reste, null, !pause);
    v.setChronometerCountDown(R.id.chrono, true);
    Notification.Builder b = new Notification.Builder(this, EN_COURS).setSmallIcon(R.drawable.petit).setColor(0xFF0B4FA8)
      .setContentTitle(etat.titre()).setContentText(etat.ensuite()).setCustomContentView(v).setStyle(new Notification.DecoratedCustomViewStyle())
      .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setVisibility(Notification.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_PROGRESS).setContentIntent(ouvre());
    if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
    if (etat.course()) b.addAction(bouton(PAUSE, pause ? "Reprendre" : "Pause")); else b.addAction(bouton(PLUS, "+15 s"));
    return b.addAction(bouton(PASSE, "Passer")).build();
  }

  private Notification fini() {
    String t = etat.course() ? "Séance terminée" : "C'est reparti", s = etat.course() ? "Ouvre Duo pour noter ta sortie." : etat.ensuite().replaceFirst("^puis ", "");
    return new Notification.Builder(this, FINI).setSmallIcon(R.drawable.petit).setColor(0xFF0B7A41).setContentTitle(t).setContentText(s.isEmpty() ? s : s.substring(0, 1).toUpperCase() + s.substring(1))
      .setAutoCancel(true).setVisibility(Notification.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_ALARM).setTimeoutAfter(etat.course() ? 30 * 60000L : 60000L).setContentIntent(ouvre()).build();
  }

  @Override public void onDestroy() {
    main.removeCallbacksAndMessages(null);
    if (etat != null && !etat.course()) etat = null;
    if (eveil.isHeld()) eveil.release();
    sons.release();
  }

  static void stoppe(Context c) { etat = null; c.stopService(new Intent(c, Minuteur.class)); c.getSystemService(NotificationManager.class).cancel(2); }
}
