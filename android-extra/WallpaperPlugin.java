package com.hongmyeongguk.app;

import android.app.WallpaperManager;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;

// 도깨비 부적을 휴대폰 배경화면으로: set = 바로 바꾸기, open = 휴대폰 '배경화면으로 설정' 화면 열기
@CapacitorPlugin(name = "Wallpaper")
public class WallpaperPlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        final String data = call.getString("data");
        final String where = call.getString("where", "both");
        if (data == null) { call.reject("no image"); return; }
        new Thread(() -> {
            try {
                byte[] b = Base64.decode(data, Base64.DEFAULT);
                Bitmap bm = BitmapFactory.decodeByteArray(b, 0, b.length);
                if (bm == null) { call.reject("decode failed"); return; }
                WallpaperManager wm = WallpaperManager.getInstance(getContext());
                if (!wm.isWallpaperSupported() || !wm.isSetWallpaperAllowed()) { call.reject("not allowed"); return; }
                int id;
                if ("home".equals(where)) id = wm.setBitmap(bm, null, true, WallpaperManager.FLAG_SYSTEM);
                else if ("lock".equals(where)) id = wm.setBitmap(bm, null, true, WallpaperManager.FLAG_LOCK);
                else {
                    id = wm.setBitmap(bm, null, true, WallpaperManager.FLAG_SYSTEM);
                    int id2 = wm.setBitmap(bm, null, true, WallpaperManager.FLAG_LOCK);
                    if (id == 0) id = id2;
                }
                JSObject r = new JSObject();
                r.put("id", id);
                if (id == 0) call.reject("set returned 0"); else call.resolve(r);
            } catch (Throwable e) {
                call.reject(e.getClass().getSimpleName() + ": " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void open(PluginCall call) {
        final String data = call.getString("data");
        if (data == null) { call.reject("no image"); return; }
        try {
            byte[] b = Base64.decode(data, Base64.DEFAULT);
            File f = new File(getContext().getCacheDir(), "dokkaebi-bujeok.jpg");
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent it;
            try {
                it = WallpaperManager.getInstance(getContext()).getCropAndSetWallpaperIntent(uri);
            } catch (Throwable e) {
                Intent a = new Intent(Intent.ACTION_ATTACH_DATA);
                a.setDataAndType(uri, "image/jpeg");
                a.putExtra("mimeType", "image/jpeg");
                a.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                it = Intent.createChooser(a, "배경화면으로 설정");
            }
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(it);
            call.resolve();
        } catch (Throwable e) {
            call.reject(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}
