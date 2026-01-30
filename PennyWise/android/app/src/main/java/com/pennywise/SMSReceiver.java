package com.pennywise;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.telephony.SmsMessage;
import android.util.Log;

import com.facebook.react.ReactApplication;
import com.facebook.react.ReactInstanceManager;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

/**
 * BroadcastReceiver for incoming SMS messages
 * Sends events to React Native for transaction parsing
 */
public class SMSReceiver extends BroadcastReceiver {
    private static final String TAG = "SMSReceiver";
    private static final String SMS_RECEIVED_EVENT = "onSMSReceived";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent.getAction() == null || !intent.getAction().equals("android.provider.Telephony.SMS_RECEIVED")) {
            return;
        }

        Bundle bundle = intent.getExtras();
        if (bundle == null) {
            return;
        }

        Object[] pdus = (Object[]) bundle.get("pdus");
        if (pdus == null || pdus.length == 0) {
            return;
        }

        String format = bundle.getString("format");

        // Process each SMS part
        StringBuilder messageBody = new StringBuilder();
        String sender = null;
        long timestamp = System.currentTimeMillis();

        for (Object pdu : pdus) {
            SmsMessage sms;
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                sms = SmsMessage.createFromPdu((byte[]) pdu, format);
            } else {
                sms = SmsMessage.createFromPdu((byte[]) pdu);
            }

            if (sms != null) {
                if (sender == null) {
                    sender = sms.getOriginatingAddress();
                    timestamp = sms.getTimestampMillis();
                }
                messageBody.append(sms.getMessageBody());
            }
        }

        if (sender != null && messageBody.length() > 0) {
            Log.d(TAG, "SMS received from: " + sender);
            sendSMSToReactNative(context, sender, messageBody.toString(), timestamp);
        }
    }

    /**
     * Send SMS data to React Native via event emitter
     */
    private void sendSMSToReactNative(Context context, String sender, String body, long timestamp) {
        try {
            ReactApplication reactApplication = (ReactApplication) context.getApplicationContext();
            ReactInstanceManager reactInstanceManager = reactApplication.getReactNativeHost().getReactInstanceManager();
            ReactContext reactContext = reactInstanceManager.getCurrentReactContext();

            if (reactContext != null) {
                WritableMap params = Arguments.createMap();
                params.putString("sender", sender);
                params.putString("address", sender);
                params.putString("body", body);
                params.putString("message", body);
                params.putDouble("timestamp", timestamp);

                reactContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                    .emit(SMS_RECEIVED_EVENT, params);

                Log.d(TAG, "SMS event sent to React Native");
            } else {
                Log.w(TAG, "ReactContext is null, cannot send SMS event");
            }
        } catch (Exception e) {
            Log.e(TAG, "Error sending SMS to React Native", e);
        }
    }
}
