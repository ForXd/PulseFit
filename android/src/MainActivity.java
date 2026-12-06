package app.pulsefit.training;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.content.res.Configuration;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private ReleaseUpdater updater;
    private FrameLayout root;
    private boolean light;
    private boolean training;

    private void applyWindow() {
        int flags = light ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0;
        if (training) flags |= View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
        getWindow().getDecorView().setSystemUiVisibility(flags);
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            android.view.WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                if (training) {
                    bars.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    bars.hide(android.view.WindowInsets.Type.systemBars());
                } else {
                    bars.show(android.view.WindowInsets.Type.systemBars());
                }
            }
        }
        root.setKeepScreenOn(training);
        root.setBackgroundColor(light ? 0xfff6f5f2 : 0xff151619);
        getWindow().setNavigationBarColor(light ? 0xfff6f5f2 : 0xff151619);
        getWindow().setStatusBarColor(light ? 0xfff6f5f2 : 0xff151619);
    }

    private final class Device {
        @JavascriptInterface public void appearance(boolean dark) {
            runOnUiThread(() -> { light = !dark; applyWindow(); });
        }
        @JavascriptInterface public boolean systemDark() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public void training(boolean enabled) {
            runOnUiThread(() -> { training = enabled; applyWindow(); });
        }
        @JavascriptInterface public void updates() {
            runOnUiThread(() -> updater.check(true));
        }
    }

    @Override protected void onPause() {
        if (web != null) web.evaluateJavascript("window.suspendTraining?.()", null);
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (updater != null) updater.resume();
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused && root != null) applyWindow();
    }

    boolean canPrompt() { return !training && !isFinishing() && !isDestroyed() && hasWindowFocus(); }


    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xff151619);
        root.setFitsSystemWindows(true);
        web = new WebView(this);
        web.setBackgroundColor(0xff151619);
        root.addView(web);
        setContentView(root);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        updater = new ReleaseUpdater(this);
        web.addJavascriptInterface(new Device(), "PulseDevice");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (local(uri)) return false;
                if (request.isForMainFrame() && "https".equals(uri.getScheme())
                        && java.util.Arrays.asList("www.oppo.com", "acsm.org", "www.nhs.uk", "www.acefitness.org").contains(uri.getHost())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (ActivityNotFoundException ignored) { }
                }
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                if (local(uri) && path != null && path.matches("/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+[.][a-zA-Z0-9]+")) {
                    try {
                        String mime = mimeType(path);
                        return new WebResourceResponse(mime, (mime.startsWith("image/") || mime.startsWith("video/") || mime.startsWith("audio/")) ? null : "UTF-8",
                                getAssets().open(path.substring(1)));
                    } catch (IOException missing) { }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority());
    }

    private static String mimeType(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "application/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".mp3")) return "audio/mpeg";
        if (path.endsWith(".mp4")) return "video/mp4";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".png")) return "image/png";
        return "application/manifest+json";
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){if(typeof dialog==='undefined')return false;"
            + "if(dialog.open){closeDialog();return true;}"
            + "if(page!=='overview'){navigate('overview');return true;}return false;})()",
            handled -> { if (!"true".equals(handled)) finish(); });
    }
}
