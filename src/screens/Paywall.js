import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { db } from '../firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

export default function Paywall({ user, onLogout }) {
  const [amount, setAmount] = useState('200');
  const [note, setNote] = useState('Transferencia enviada por WhatsApp');
  const [whatsappRef, setWhatsappRef] = useState('WA-REF-001');
  const [sending, setSending] = useState(false);

  async function sendTicket(){
    try{
      setSending(true);
      await addDoc(collection(db, 'payments'), {
        userId: user.uid,
        amount: Number(amount) || 0,
        note,
        whatsappRef,
        status: 'pending',
        ts: serverTimestamp(),
      });
      Alert.alert('Listo', 'Ticket enviado. Te avisamos al aprobarse.');
    } catch(e) {
      Alert.alert('Error', String(e?.message || e));
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={S.wrap}>
      <Text style={S.title}>Suscripción requerida</Text>
      <Text style={S.desc}>Envía el comprobante por WhatsApp y captura aquí una referencia.</Text>

      <Text style={S.label}>Monto</Text>
      <TextInput style={S.input} keyboardType="numeric" value={amount} onChangeText={setAmount}/>

      <Text style={S.label}>Referencia (WhatsApp)</Text>
      <TextInput style={S.input} value={whatsappRef} onChangeText={setWhatsappRef}/>

      <Text style={S.label}>Nota</Text>
      <TextInput style={S.input} value={note} onChangeText={setNote}/>

      <Pressable style={[S.btn, {opacity: sending?0.6:1}]} onPress={sendTicket} disabled={sending}>
        <Text style={S.btnTxt}>{sending ? 'Enviando...' : 'Enviar ticket'}</Text>
      </Pressable>

      <Pressable style={[S.btn, {backgroundColor:'#334'}]} onPress={onLogout}>
        <Text style={S.btnTxt}>Salir</Text>
      </Pressable>
    </View>
  );
}

const S = StyleSheet.create({
  wrap:{ flex:1, backgroundColor:'#0b0f14', padding:16 },
  title:{ color:'#e5ecff', fontSize:22, fontWeight:'800', marginBottom:6 },
  desc:{ color:'#9fb0c8', marginBottom:14 },
  label:{ color:'#cbd5e1', marginTop:10 },
  input:{ backgroundColor:'#0f1522', color:'#e5ecff', paddingHorizontal:12, paddingVertical:10, borderRadius:10, borderColor:'#1f2937', borderWidth:1, marginTop:6 },
  btn:{ backgroundColor:'#0b8', padding:12, borderRadius:10, alignItems:'center', marginTop:14 },
  btnTxt:{ color:'#e5ecff', fontWeight:'800' },
});
