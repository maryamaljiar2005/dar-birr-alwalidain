package com.daralwalidain.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DarPrintPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
