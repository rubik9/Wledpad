import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'; // ✅ Provider + SafeAreaView correctos
import { auth, db } from './src/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import Paywall from './src/screens/Paywall';
import Pad from './src/screens/Pad';

export default function App() {
  const [user, setUser] = useState(null);
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);

  // demo
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(()=>{
    const unsub = onAuthStateChanged(auth, async (u)=>{
      setUser(u);
      if(!u){ setSub(null); setLoading(false); return; }
      try { await setDoc(doc(db,'users',u.uid), { lastSeen: serverTimestamp() }, { merge:true }); } catch {}
      const stop = onSnapshot(doc(db,'users',u.uid), (snap)=>{
        const d = snap.data();
        setSub(d?.subscription ?? null);
        setLoading(false);
      });
      return ()=>stop();
    });
    return ()=>unsub();
  },[]);

  async function doLogin(){
    try{
      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password.trim());
    }catch(e){ Alert.alert('Login', String(e?.message||e)); setLoading(false); }
  }
  async function doLogout(){ await signOut(auth); }

  const now = Math.floor(Date.now()/1000);
  const isActive = useMemo(()=>{
    if(!sub) return false;
    if(sub.blocked) return false;
    if(sub.status && sub.status !== 'active') return false;
    if(typeof sub.expiresAt === 'number' && sub.expiresAt < now) return false;
    return true;
  },[sub, now]);

  return (
    <SafeAreaProvider>
      {loading ? (
        <SafeAreaView style={S.center}>
          <ActivityIndicator />
          <Text style={{color:'#cbd5e1'}}>Cargando...</Text>
        </SafeAreaView>
      ) : !user ? (
        <SafeAreaView style={S.container}>
          <Text style={S.title}>Iniciar sesión</Text>
          <TextInput style={S.input} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none"/>
          <TextInput style={S.input} value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry/>
          <Pressable style={S.btn} onPress={doLogin}><Text style={S.btnTxt}>Entrar</Text></Pressable>
        </SafeAreaView>
      ) : (
        <SafeAreaView style={{flex:1, backgroundColor:'#0b0f14'}}>
          {!isActive ? <Paywall user={user} onLogout={doLogout}/> : <Pad onLogout={doLogout}/>}
        </SafeAreaView>
      )}
    </SafeAreaProvider>
  );
}

const S = StyleSheet.create({
  container:{ flex:1, backgroundColor:'#0b0f14', padding:16 },
  center:{ flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'#0b0f14' },
  title:{ color:'#e5ecff', fontSize:22, fontWeight:'800', marginBottom:12 },
  input:{ backgroundColor:'#0f1522', color:'#e5ecff', paddingHorizontal:12, paddingVertical:10, borderRadius:10, borderColor:'#1f2937', borderWidth:1, marginBottom:10 },
  btn:{ backgroundColor:'#0b8', padding:12, borderRadius:10, alignItems:'center' },
  btnTxt:{ color:'#071c12', fontSize:16, fontWeight:'800' },
});
