import React, { useRef, useEffect } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function PaymentWebView({ url, onClose }) {
  const timeoutRef = useRef(null);

  // Clear timeout if component unmounts
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {clearTimeout(timeoutRef.current);}
    };
  }, []);

  const handlePaymentResult = (params) => {
    // wait 5s then close
    timeoutRef.current = setTimeout(() => {
      onClose?.(params);
    }, 5000);
  };

  const parseParams = (url) => {
    try {
      const queryString = url.split('?')[1];
      const searchParams = new URLSearchParams(queryString);
      let result = {};
      for (const [key, value] of searchParams.entries()) {
        result[key] = value;
      }
      return result;
    } catch {
      return {};
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <WebView
        source={{ uri: url }}
        onShouldStartLoadWithRequest={(request) => {
          console.log('request.url:onShouldStartLoadWithRequest', request.url);
          // Detect payment status page
          if (request.url.includes('/payment/status')) {
            console.log('request.url:includes', request.url);
            
            const params = parseParams(request.url);
            handlePaymentResult(params);
            return true; // still allow WebView to show status page
          }
          return true;
        }}
      />
    </View>
  );
}
