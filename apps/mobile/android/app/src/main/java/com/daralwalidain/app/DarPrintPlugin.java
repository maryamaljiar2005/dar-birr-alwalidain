package com.daralwalidain.app;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Prints a page of HTML (a receipt) with Android's print screen, which can also save it as a PDF. */
@CapacitorPlugin(name = "DarPrint")
public class DarPrintPlugin extends Plugin {
    private WebView printView; // kept until printing ends, or the page would be dropped

    @PluginMethod
    public void print(PluginCall call) {
        final String html = call.getString("html");
        final String name = call.getString("name", "receipt");
        if (html == null) { call.reject("no html"); return; }
        getActivity().runOnUiThread(() -> {
            WebView wv = new WebView(getContext());
            printView = wv;
            wv.setWebViewClient(new WebViewClient() {
                @Override
                public void onPageFinished(WebView view, String url) {
                    PrintManager pm = (PrintManager) getContext().getSystemService(Context.PRINT_SERVICE);
                    if (pm == null) { call.reject("printing is not available"); return; }
                    pm.print(name, view.createPrintDocumentAdapter(name), new PrintAttributes.Builder().build());
                    call.resolve();
                }
            });
            wv.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
        });
    }
}
