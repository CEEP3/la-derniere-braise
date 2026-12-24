package fr.ceep3.braise;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Le jeu en plein écran, à son adresse habituelle : toujours à jour, et jouable hors ligne après la première ouverture (sw.js). */
public class MainActivity extends Activity {
    static final String JEU = "https://serveur.tail43c9a7.ts.net/la-derniere-braise/";
    static final String PANNE = "<!doctype html><html lang=fr><meta charset=utf-8><meta name=viewport content='width=device-width'>"
        + "<body style='margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#1d1213;color:#f6e7c8;font:17px sans-serif;text-align:center'>"
        + "<h1 style='font:700 26px serif;margin:0 24px'>Le feu dort encore</h1><p style='margin:0 30px;color:#c9b08e'>La première ouverture a besoin d’internet, et le serveur du jeu se repose la nuit (de 2 h 30 à 12 h 30). Ensuite, tu pourras jouer même sans réseau.</p>"
        + "<a href='" + JEU + "' style='background:#e8662c;color:#1b1011;padding:13px 26px;border-radius:11px;text-decoration:none;font-weight:700'>Réessayer</a></body></html>";
    private WebView vue;

    @Override protected void onCreate(Bundle b) { super.onCreate(b); ouvrir(); }

    private void ouvrir() {
        vue = new WebView(this);
        vue.setBackgroundColor(0xFF1D1213);
        WebSettings r = vue.getSettings();
        r.setJavaScriptEnabled(true); r.setDomStorageEnabled(true); r.setMediaPlaybackRequiresUserGesture(false);
        r.setAllowFileAccess(false); r.setAllowContentAccess(false); r.setTextZoom(100);
        r.setUserAgentString(r.getUserAgentString() + " BraiseAppli/1");
        vue.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                String u = q.getUrl().toString();
                if (u.startsWith(JEU)) return false;
                if (u.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception x) { /* pas de navigateur */ }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest q, WebResourceError x) { if (q.isForMainFrame()) panne(v); }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest q, android.webkit.WebResourceResponse x) { if (q.isForMainFrame() && x.getStatusCode() >= 500) panne(v); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { v.destroy(); ouvrir(); return true; }
        });
        setContentView(vue);
        vue.loadUrl(JEU);
    }
    private void panne(WebView v) { v.loadDataWithBaseURL(null, PANNE, "text/html", "utf-8", null); }

    /** Retour : ferme la fenêtre ouverte dans le jeu, sinon met l'appli en arrière-plan (la partie est déjà enregistrée). */
    @Override public void onBackPressed() {
        vue.evaluateJavascript("(()=>{const v=document.querySelector('#voile');if(!v||v.hidden)return 0;if(v.dataset.fermable)v.click();return 1})()", s -> { if (!"1".equals(s)) moveTaskToBack(true); });
    }
    @Override protected void onPause() { vue.evaluateJavascript("0", null); vue.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); vue.onResume(); }
    @Override protected void onDestroy() { vue.destroy(); super.onDestroy(); }
}
