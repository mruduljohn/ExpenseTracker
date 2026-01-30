package com.pennywise.sms;

import android.Manifest;
import android.content.ContentResolver;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.util.Log;

import androidx.core.content.ContextCompat;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import org.json.JSONObject;

import java.util.HashMap;
import java.util.Map;

/**
 * Native module for reading SMS messages from the device
 */
public class SMSModule extends ReactContextBaseJavaModule {
    private static final String TAG = "SMSModule";
    private final ReactApplicationContext reactContext;

    public SMSModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "SmsAndroid";
    }

    @Override
    public Map<String, Object> getConstants() {
        final Map<String, Object> constants = new HashMap<>();
        constants.put("SMS_RECEIVED_EVENT", "onSMSReceived");
        return constants;
    }

    /**
     * Check if SMS permission is granted
     */
    @ReactMethod
    public void hasPermission(Callback callback) {
        boolean hasPermission = ContextCompat.checkSelfPermission(reactContext,
                Manifest.permission.READ_SMS) == PackageManager.PERMISSION_GRANTED;
        callback.invoke(hasPermission);
    }

    /**
     * List SMS messages with filtering options
     * filterJson: {"box": "inbox", "minDate": timestamp, "maxCount": 1000}
     */
    @ReactMethod
    public void list(String filterJson, Callback errorCallback, Callback successCallback) {
        try {
            // Check permission
            if (ContextCompat.checkSelfPermission(reactContext, Manifest.permission.READ_SMS)
                    != PackageManager.PERMISSION_GRANTED) {
                errorCallback.invoke("SMS permission not granted");
                return;
            }

            JSONObject filter = new JSONObject(filterJson);
            String box = filter.optString("box", "inbox");
            long minDate = filter.optLong("minDate", 0);
            int maxCount = filter.optInt("maxCount", 1000);

            Uri uri = getUriForBox(box);
            ContentResolver cr = reactContext.getContentResolver();

            String selection = null;
            String[] selectionArgs = null;

            if (minDate > 0) {
                selection = "date >= ?";
                selectionArgs = new String[]{String.valueOf(minDate)};
            }

            String sortOrder = "date DESC LIMIT " + maxCount;

            Cursor cursor = cr.query(uri, null, selection, selectionArgs, sortOrder);

            WritableArray messages = Arguments.createArray();
            int count = 0;

            if (cursor != null) {
                int idIndex = cursor.getColumnIndex("_id");
                int addressIndex = cursor.getColumnIndex("address");
                int bodyIndex = cursor.getColumnIndex("body");
                int dateIndex = cursor.getColumnIndex("date");
                int typeIndex = cursor.getColumnIndex("type");

                while (cursor.moveToNext() && count < maxCount) {
                    WritableMap sms = Arguments.createMap();

                    if (idIndex >= 0) sms.putString("_id", cursor.getString(idIndex));
                    if (addressIndex >= 0) sms.putString("address", cursor.getString(addressIndex));
                    if (bodyIndex >= 0) sms.putString("body", cursor.getString(bodyIndex));
                    if (dateIndex >= 0) sms.putString("date", cursor.getString(dateIndex));
                    if (typeIndex >= 0) sms.putInt("type", cursor.getInt(typeIndex));

                    messages.pushMap(sms);
                    count++;
                }
                cursor.close();
            }

            Log.d(TAG, "Read " + count + " SMS messages");
            successCallback.invoke(count, messages.toString());

        } catch (Exception e) {
            Log.e(TAG, "Error reading SMS", e);
            errorCallback.invoke(e.getMessage());
        }
    }

    /**
     * Get URI for SMS box type
     */
    private Uri getUriForBox(String box) {
        switch (box) {
            case "inbox":
                return Uri.parse("content://sms/inbox");
            case "sent":
                return Uri.parse("content://sms/sent");
            case "draft":
                return Uri.parse("content://sms/draft");
            default:
                return Uri.parse("content://sms/");
        }
    }

    /**
     * Send event to React Native
     */
    private void sendEvent(String eventName, WritableMap params) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
            .emit(eventName, params);
    }
}
