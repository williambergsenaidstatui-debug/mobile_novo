// pages/Login.js
import React, { useState } from 'react';
import axios from 'axios';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Botao from '../components/Botao';
import Container from '../components/Container';
import Input from '../components/Input';

const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2/api' : 'http://127.0.0.1/api';
const API_HEADERS = {
  Accept: 'application/json',
  Host: 'loja-de-aluguel-de-carros.test',
};

const colors = {
  black: '#111111',
  charcoal: '#1C1C1C',
  graphite: '#2B2B2B',
  gray: '#8A8A8A',
  lightGray: '#E7E7E7',
  yellow: '#FFD23F',
  orange: '#FF8A00',
  white: '#FFFFFF',
};

export default function Login({ navigation }) {
  const [formData, setFormData] = useState({
    usuario: '',
    senha: '',
  });
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!formData.usuario || !formData.senha) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/login_novo`, {
        params: {
          email: formData.usuario,
          senha: formData.senha,
        },
        headers: API_HEADERS,
      });

      if (response.data?.erro === 's') {
        Alert.alert('Erro', response.data?.msg || 'Email ou senha invalidos');
        return;
      }

      navigation.replace('Inicio', {
        token: response.data?.token,
        email: formData.usuario,
      });
    } catch (error) {
      console.log('ERRO LOGIN', error.response?.data || error.message);
      Alert.alert('Erro', 'Nao foi possivel conectar ao servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Container>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <MaterialIcons name="directions-car" size={54} color={colors.black} />
            </View>
          </View>

          <Text style={styles.title}>Drive Rent</Text>
          <Text style={styles.subtitle}>Entre para reservar seu proximo carro</Text>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <MaterialIcons name="person" size={20} color={colors.yellow} style={styles.inputIcon} />
              <Input
                placeholder="Email, telefone ou usuario"
                value={formData.usuario}
                onChangeText={(text) => handleChange('usuario', text)}
                style={styles.input}
              />
            </View>

            <View style={styles.inputContainer}>
              <MaterialIcons name="lock" size={20} color={colors.yellow} style={styles.inputIcon} />
              <Input
                placeholder="Senha"
                value={formData.senha}
                onChangeText={(text) => handleChange('senha', text)}
                secureTextEntry
                style={styles.input}
              />
            </View>

            <Botao txtBtn="Entrar" onPress={handleLogin} loading={loading} />

            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ou</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.googleButton}
              onPress={() => Alert.alert('Google', 'Login com Google')}
            >
              <MaterialIcons name="android" size={24} color={colors.orange} />
              <Text style={styles.googleButtonText}>Continuar com Google</Text>
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Nao possui conta? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
                <Text style={styles.registerLink}>Cadastre-se</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.forgotContainer}
              onPress={() => Alert.alert('Recuperar', 'Esqueceu a senha')}
            >
              <Text style={styles.forgotText}>Esqueceu a senha?</Text>
            </TouchableOpacity>
          </View>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    backgroundColor: colors.black,
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 18,
    marginTop: 54,
  },
  logoCircle: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    height: 104,
    justifyContent: 'center',
    width: 104,
  },
  title: {
    color: colors.white,
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.lightGray,
    fontSize: 14,
    marginBottom: 32,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    height: 54,
    marginBottom: 14,
  },
  inputIcon: {
    paddingHorizontal: 12,
  },
  input: {
    backgroundColor: 'transparent',
    color: colors.white,
    flex: 1,
    height: 52,
    marginBottom: 0,
    paddingHorizontal: 0,
  },
  dividerContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    marginVertical: 22,
  },
  dividerLine: {
    backgroundColor: colors.graphite,
    flex: 1,
    height: 1,
  },
  dividerText: {
    color: colors.gray,
    fontSize: 14,
    marginHorizontal: 12,
  },
  googleButton: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 22,
    paddingVertical: 14,
  },
  googleButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 10,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  registerText: {
    color: colors.gray,
    fontSize: 14,
  },
  registerLink: {
    color: colors.yellow,
    fontSize: 14,
    fontWeight: '900',
  },
  forgotContainer: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 16,
  },
  forgotText: {
    color: colors.orange,
    fontSize: 14,
    fontWeight: '700',
  },
});
