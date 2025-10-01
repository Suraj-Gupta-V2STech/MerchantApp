import React, { useRef, useState } from 'react';
import {
  View,
  Button,
  TextInput,
  StyleSheet,
  Text,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Picker } from '@react-native-picker/picker';
import PaymentWebView from './PaymentWebView';

const validationSchema = Yup.object().shape({
  merchantId: Yup.string().required('Merchant Code is required'),
  uniqueRefNo: Yup.string().required('Unique Ref No is required'),
  amount: Yup.number().required('Amount is required'),
  currency: Yup.string().required('Currency is required'),
});
const generateUniqueRefNo = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const createOrderApi = async (formData) => {
  try {
    const response = await axios.post(
      'https://beta.payment.v2stech.com/v1/orders/create',
      formData,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': 'hari',
          'Authorization': 'Bearer eyJhbGciOiJSUzI1NiJ9.eyJtZXJjaGFudENvZGUiOiJoYXJpIiwibWVyY2hhbnRJZCI6IjIiLCJzdWIiOiIyIiwiaWF0IjoxNzU4NTQwOTMxLCJleHAiOjE3NjU3NDA5MzF9.DrcOZ7_UEGn6eJFcCBGzLJjMdhZD3Pmh4i-r7qVeNXZOggUE0eFLaohhOE7iEVsPNTfJcbsqnf4APpoIF6r2XU3_OuGiMqLE8uwtJcXdJqdmXC1zvq09bz3N_jiRn_N1QbrVWbqPEWywnjE57JvPMo-e_2vdrZf01Pau2pk173S0R2kNa0syfCZ5aE8FJuv71YFPtFbFiTOlZFVoolUKREDhAQRTnDmyCiNEZEi4PYkXQNFcMesq8nyAGdjn5ZsCI7LK1Z4ZHi9VWp7-eqtQOons8P_bBj8YxqhMFtZ6-KJK6yj5cCFQk2XDXwnaRuCBOROkBXTHdszCesXN0Osjug',
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error.response?.data || error.message);
    throw error;
  }
};

const FormScreen = () => {
  const [webUrl, setWebUrl] = useState('');
  const [uniqueRefNo, setUniqueRefNo] = useState(() => generateUniqueRefNo());
  const formikRef = useRef(null);

  const mutation = useMutation(createOrderApi, {
    onError: (error) => {
      console.log('Error:', error);
      alert('Something went wrong!');
    },
  });

  // Called when user closes the PaymentWebView
  const handlePaymentClose = (params) => {
    console.log('Payment Result:', params);
    setWebUrl(''); // close WebView (hide it)

    // Generate new uniqueRefNo and set it in both state and Formik
    const newRef = generateUniqueRefNo();
    setUniqueRefNo(newRef);
    if (formikRef.current && typeof formikRef.current.setFieldValue === 'function') {
      formikRef.current.setFieldValue('uniqueRefNo', newRef);
    }

    alert(`Payment completed with status: ${params?.status || 'unknown'}`);
  };

  // Render PaymentWebView if webUrl exists
  if (webUrl) {
    return <PaymentWebView url={webUrl} onClose={handlePaymentClose} />;
  }

  return (
    <Formik
      innerRef={formikRef} 
      initialValues={{
        merchantId: '1',
        uniqueRefNo: uniqueRefNo,
        amount: '500',
        currency: 'INR',
        returnUrl: 'https://www.google.com/',
      }}
      validationSchema={validationSchema}
      onSubmit={(values, formikHelpers) => {
        // call the API via react-query
        mutation.mutate(values, {
          onSuccess: (data) => {
            setWebUrl(`https://beta.payment.v2stech.com${data?.redirectUrl}`);

            const newRef = generateUniqueRefNo();
            setUniqueRefNo(newRef);

            if (formikRef.current && typeof formikRef.current.setFieldValue === 'function') {
              formikRef.current.setFieldValue('uniqueRefNo', newRef);
            } else {
              formikHelpers.setFieldValue('uniqueRefNo', newRef);
            }
          },
        });
      }}
    >
      {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched }) => (
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>Create New Order</Text>

          {/* Merchant Code */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Merchant Code</Text>
            <TextInput
              placeholder="Enter Merchant Code"
              placeholderTextColor="#ccc"
              style={styles.input}
              onChangeText={handleChange('merchantId')}
              onBlur={handleBlur('merchantId')}
              value={values.merchantId}
            />
            {touched.merchantId && errors.merchantId && (
              <Text style={styles.error}>{errors.merchantId}</Text>
            )}
          </View>

          {/* Unique Ref No */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Unique Ref No</Text>
            <TextInput
              placeholder="Enter Unique Ref No"
              placeholderTextColor="#ccc"
              style={styles.input}
              onChangeText={handleChange('uniqueRefNo')}
              onBlur={handleBlur('uniqueRefNo')}
              value={values.uniqueRefNo}
            />
            {touched.uniqueRefNo && errors.uniqueRefNo && (
              <Text style={styles.error}>{errors.uniqueRefNo}</Text>
            )}
          </View>

          {/* Amount */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Amount</Text>
            <TextInput
              placeholder="Enter Amount"
              placeholderTextColor="#ccc"
              style={styles.input}
              keyboardType="numeric"
              onChangeText={handleChange('amount')}
              onBlur={handleBlur('amount')}
              value={values.amount}
            />
            {touched.amount && errors.amount && (
              <Text style={styles.error}>{errors.amount}</Text>
            )}
          </View>

          {/* Currency */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Currency</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={values.currency}
                style={styles.picker}
                onValueChange={(itemValue) => setFieldValue('currency', itemValue)}
              >
                <Picker.Item label="INR (₹)" value="INR" />
                <Picker.Item label="USD ($)" value="USD" />
                <Picker.Item label="EUR (€)" value="EUR" />
              </Picker>
            </View>
            {touched.currency && errors.currency && (
              <Text style={styles.error}>{errors.currency}</Text>
            )}
          </View>

          {/* Return URL */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Return URL</Text>
            <TextInput
              placeholder="https://example.com"
              style={styles.input}
              placeholderTextColor="#ccc"
              onChangeText={handleChange('returnUrl')}
              onBlur={handleBlur('returnUrl')}
              value={values.returnUrl}
            />
            {touched.returnUrl && errors.returnUrl && (
              <Text style={styles.error}>{errors.returnUrl}</Text>
            )}
          </View>

          {/* Submit Button */}
          {mutation.isLoading ? (
            <ActivityIndicator size="large" color="#007AFF" />
          ) : (
            <Button title="Create Order" onPress={handleSubmit} />
          )}
        </ScrollView>
      )}
    </Formik>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#F9FAFB' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  fieldContainer: { marginBottom: 15 },
  label: { fontSize: 14, color: '#555', marginBottom: 5, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: '#ccc', backgroundColor: '#fff', padding: 12, borderRadius: 8, fontSize: 16, color: '#333' },
  picker: { color: '#000', fontSize: 16 },
  pickerWrapper: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff' },
  error: { color: 'red', marginTop: 5, fontSize: 13 },
});

export default FormScreen;
