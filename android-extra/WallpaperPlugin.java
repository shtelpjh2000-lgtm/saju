package com.hongmyeongguk.app;

import android.app.WallpaperManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// 도깨비 부적을 휴대폰 배경화면(홈·잠금)으로 바로 설정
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
                WallpaperManager wm = WallpaperManager.getInstance(getContext());
                int f = "home".equals(where) ? WallpaperManager.FLAG_SYSTEM
                      : "lock".equals(where) ? WallpaperManager.FLAG_LOCK
                      : (WallpaperManager.FLAG_SYSTEM | WallpaperManager.FLAG_LOCK);
                wm.setBitmap(bm, null, true, f);
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? "failed" : e.getMessage());
            }
        }).start();
    }
}
