import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MapView = (props: any) => (
  <View style={[styles.container, props.style]}>
    <Text style={styles.text}>Map Placeholder (Web)</Text>
    {props.children}
  </View>
);

export const Marker = (props: any) => (
  <View style={props.style}>
    {props.children}
  </View>
);

export const Callout = (props: any) => (
  <View style={props.style}>
    {props.children}
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#374151',
    fontWeight: '600',
  },
});

export default MapView;
