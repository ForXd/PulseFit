package app.pulsefit.training;

import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

final class ReleaseUpdater {
    private static final ExecutorService IO = Executors.newSingleThreadExecutor();
    private static final int MAX_BYTES = 32 * 1024 * 1024;
    private final MainActivity activity;
    private final SharedPreferences prefs;
    private boolean busy, checkedThisVisit;
    ReleaseUpdater(MainActivity activity) {
        this.activity = activity;
        prefs = activity.getSharedPreferences("release",0);
    }
    void resume() {
        String tag = prefs.getString("awaitingPermission",null);
        if (tag != null) {
            prefs.edit().remove("awaitingPermission").apply();
            if (activity.getPackageManager().canRequestPackageInstalls()) install(tag);
            else message("可在「外观与版本」中重新检查更新。");
        } else if (!checkedThisVisit) {
            checkedThisVisit = true;
            check(false);
        }
    }
    private void message(String text) {
        Toast.makeText(activity,text,Toast.LENGTH_LONG).show();
    }
    private static HttpURLConnection connect(String address) throws IOException {
        HttpURLConnection c = (HttpURLConnection)new URL(address).openConnection();
        c.setConnectTimeout(12000); c.setReadTimeout(25000);
        c.setRequestProperty("User-Agent","PulseFit-Android");
        if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("HTTP error"); }
        return c;
    }
    private PackageInfo installed() throws PackageManager.NameNotFoundException {
        return activity.getPackageManager().getPackageInfo(activity.getPackageName(),PackageManager.GET_SIGNING_CERTIFICATES);
    }
    private static boolean newer(String tag,String installed) {
        if (!tag.matches("v[0-9]{1,6}\\.[0-9]{1,6}\\.[0-9]{1,6}")) return false;
        String[] a=tag.substring(1).split("\\."), b=installed.split("\\.");
        for (int i=0;i<3;i++) {
            int difference=Integer.compare(Integer.parseInt(a[i]),Integer.parseInt(b[i]));
            if (difference!=0) return difference>0;
        }
        return false;
    }
    void check(boolean manual) {
        if (busy) { if(manual) message("正在检查或下载更新"); return; }
        if (!manual && System.currentTimeMillis()-prefs.getLong("checked",0)<6*3600000L) return;
        busy=true;
        if(manual) message("正在检查 GitHub Release…");
        IO.execute(()->{
            try {
                String repository = activity.getString(R.string.release_repository);
                HttpURLConnection c = connect("https://api.github.com/repos/"+repository+"/releases/latest");
                JSONObject release;
                try(InputStream in=c.getInputStream(); ByteArrayOutputStream data=new ByteArrayOutputStream()) {
                    byte[] buffer=new byte[8192];int n;
                    while((n=in.read(buffer))!=-1){data.write(buffer,0,n);if(data.size()>1024*1024)throw new IOException();}
                    release=new JSONObject(data.toString("UTF-8"));
                } finally {c.disconnect();}
                String tag=release.getString("tag_name");
                boolean available=newer(tag,installed().versionName) && !release.optBoolean("draft") && !release.optBoolean("prerelease");
                String url="https://github.com/"+repository+"/releases/download/"+tag+"/PulseFit.apk";
                int size=0;
                if (available) {
                    JSONArray assets=release.getJSONArray("assets");
                    for(int i=0;i<assets.length();i++){
                        JSONObject a=assets.getJSONObject(i);
                        if(url.equals(a.optString("browser_download_url")) && "uploaded".equals(a.optString("state"))) size=a.getInt("size");
                    }
                    if(size<=0 || size>MAX_BYTES)throw new IOException("APK unavailable");
                }
                final int expected=size;
                activity.runOnUiThread(()->{
                    busy=false;
                    if(activity.isDestroyed()||activity.isFinishing())return;
                    if(!available){prefs.edit().putLong("checked",System.currentTimeMillis()).apply();if(manual)message("已经是最新版本");return;}
                    if(!manual && !activity.canPrompt())return;
                    prefs.edit().putLong("checked",System.currentTimeMillis()).apply();
                    new AlertDialog.Builder(activity).setTitle("发现脉练 "+tag).setMessage("下载更新后，系统会请你确认安装。")
                        .setNegativeButton("稍后",null).setPositiveButton("下载更新",(d,w)->download(tag,url,expected)).show();
                });
            } catch(Exception error){failed(manual,"暂时无法检查 GitHub Release，请稍后重试。");}
        });
    }
    private void failed(boolean report,String text) {
        activity.runOnUiThread(()->{busy=false;if(report && !activity.isDestroyed())message(text);});
    }
    private void verify(File file,String tag) throws Exception {
        PackageInfo current=installed();
        PackageInfo apk=activity.getPackageManager().getPackageArchiveInfo(file.getPath(),PackageManager.GET_SIGNING_CERTIFICATES);
        if(apk==null || !current.packageName.equals(apk.packageName) || !tag.equals("v"+apk.versionName)
            || apk.getLongVersionCode()<=current.getLongVersionCode() || apk.signingInfo==null
            || !Arrays.equals(apk.signingInfo.getApkContentsSigners(),current.signingInfo.getApkContentsSigners()))
            throw new IOException("Invalid update");
    }
    private void download(String tag,String url,int size) {
        if(busy)return;
        busy=true;message("正在下载更新…");
        IO.execute(()->{
            File staging=null;
            try{
                staging=File.createTempFile("pulsefit-",".apk",activity.getCacheDir());
                HttpURLConnection c=connect(url);
                try(InputStream in=c.getInputStream(); FileOutputStream out=new FileOutputStream(staging)){
                    byte[] buf=new byte[16384];int n,total=0;
                    while((n=in.read(buf))!=-1){total+=n;if(total>size)throw new IOException();out.write(buf,0,n);}
                    if(total!=size)throw new IOException();
                } finally{c.disconnect();}
                verify(staging,tag);
                if(!staging.renameTo(new File(activity.getCacheDir(),"update.apk")))throw new IOException();
                activity.runOnUiThread(()->{busy=false;if(!activity.isDestroyed()&&!activity.isFinishing()) install(tag);});
            }catch(Exception error){failed(true,"更新包下载或校验失败，请重新检查更新。");}
            finally{if(staging!=null)staging.delete();}
        });
    }
    private void install(String tag) {
        try {
            verify(new File(activity.getCacheDir(),"update.apk"),tag);
            if(!activity.getPackageManager().canRequestPackageInstalls()){
                prefs.edit().putString("awaitingPermission",tag).apply();
                activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())));
                return;
            }
            Intent intent=new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateFile.URI,UpdateFile.MIME);
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            activity.startActivity(intent);
        } catch(Exception error){message("无法打开更新包，请重新检查更新。");}
    }
}
