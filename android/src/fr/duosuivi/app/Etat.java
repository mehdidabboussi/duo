package fr.duosuivi.app;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Le minuteur, sous la même forme que dans l'application web. Aucune dépendance à Android : testable seul. */
final class Etat {
  final JSONObject j;
  Etat(String texte) throws JSONException { j = new JSONObject(texte); }

  boolean course() { return j.has("suite"); }
  long fin() { return j.optLong("fin"); }
  long pause() { return j.optLong("pause"); }
  int i() { return j.optInt("i"); }
  JSONArray suite() { return j.optJSONArray("suite"); }
  JSONObject phase(int n) { return course() ? suite().optJSONObject(n) : null; }
  boolean termine() { return course() ? i() >= suite().length() : j.optBoolean("fini"); }

  String titre() { JSONObject p = phase(i()); return p != null ? p.optString("t") : "Repos"; }
  String ensuite() {
    if (!course()) return j.optString("texte").replaceFirst("^Repos, ", "");
    JSONObject p = phase(i() + 1);
    if (p == null) return "dernière étape";
    int s = p.optInt("sec");
    return "puis " + ("cours".equals(p.optString("g")) ? "cours" : "marche") + ", " + (s % 60 == 0 ? s / 60 + " min" : s + " s");
  }

  /** Passe les étapes arrivées à leur terme. Renvoie le son à jouer, ou null s'il ne s'est rien passé. */
  String avance(long maintenant) throws JSONException {
    if (pause() > 0 || termine() || maintenant < fin()) return null;
    if (!course()) { j.put("fini", true); return "fin"; }
    while (!termine() && maintenant >= fin()) {
      int n = i() + 1;
      j.put("i", n);
      if (n < suite().length()) j.put("fin", fin() + phase(n).optLong("sec") * 1000); else j.put("arret", fin());
    }
    return termine() ? "fin" : phase(i()).optString("g");
  }

  void plus(int secondes) throws JSONException { j.put("fin", fin() + secondes * 1000L); j.put("sec", j.optInt("sec") + secondes); }

  void basculePause(long n) throws JSONException {
    if (pause() > 0) { j.put("fin", n + pause()); j.put("pauses", j.optLong("pauses") + n - j.optLong("pausedebut", n)); j.put("pause", 0); }
    else { j.put("pause", Math.max(1, fin() - n)); j.put("pausedebut", n); }
  }

  void passe(long n) throws JSONException { if (pause() > 0) basculePause(n); j.put("fin", n); avance(n); }
}
