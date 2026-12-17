package ovh.olidev.bipbip;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

public class Launcher extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        try {
            Bundle config = getPackageManager().getApplicationInfo(
                getPackageName(), PackageManager.GET_META_DATA).metaData;
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(config.getString("site"))));
        } catch (ActivityNotFoundException | PackageManager.NameNotFoundException ex) {
            Toast.makeText(this, "Impossible d’ouvrir BipBip", Toast.LENGTH_LONG).show();
        } finally {
            finish();
        }
    }
}
