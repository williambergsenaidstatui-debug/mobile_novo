// pages/CadastroScreen.js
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
import ErrorMessage from '../components/ErrorMessage';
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
  danger: '#FF5A4E',
};

export default function CadastroScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [birth_date, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [genero, setGenero] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSenha, setShowSenha] = useState(false);

  const validarFormulario = () => {
    const novosErros = {};
    let valido = true;

    if (!name.trim()) {
      novosErros.nome = 'Nome obrigatorio';
      valido = false;
    }

    if (!email.trim()) {
      novosErros.email = 'E-mail obrigatorio';
      valido = false;
    } else if (!email.includes('@')) {
      novosErros.email = 'E-mail invalido';
      valido = false;
    }

    if (!birth_date.trim()) {
      novosErros.birth_date = 'Data de nascimento obrigatoria';
      valido = false;
    }

    if (!phone.trim()) {
      novosErros.telefone = 'Telefone obrigatorio';
      valido = false;
    }

    if (!genero.trim()) {
      novosErros.genero = 'Genero obrigatorio';
      valido = false;
    }

    if (!password) {
      novosErros.senha = 'Senha obrigatoria';
      valido = false;
    } else if (password.length < 6) {
      novosErros.senha = 'Senha deve ter pelo menos 6 caracteres';
      valido = false;
    }

    setErrors(novosErros);
    return valido;
  };

  function formatoApi(data) {
    if (!data) return null;
    const [dia, mes, ano] = data.split('/');
    return `${ano}-${mes}-${dia}`;
  }

  async function handleCadastro() {
    if (!validarFormulario()) {
      return;
    }

    setLoading(true);

    const values = {
      nome: name,
      email,
      telefone: phone,
      nascimento: formatoApi(birth_date),
      genero,
      senha: password,
    };

    try {
      const response = await axios.post(`${API_URL}/cadastro_de_usuario`, values, {
        headers: API_HEADERS,
      });
      console.log(response.data);

      if (response.data?.erro === 's') {
        Alert.alert('Erro', response.data?.msg || 'Erro ao cadastrar usuario');
        return;
      }

      Alert.alert('Sucesso', 'Conta criada com sucesso');
      navigation.replace('Login');
    } catch (error) {
      console.log('ERRO', error.response?.data?.errors || error.message);

      if (error.response?.data?.errors) {
        const erros = Object.values(error.response.data.errors).flat();
        Alert.alert('Erro', erros.join('\n'));
      } else {
        Alert.alert('Erro', 'Erro ao cadastrar usuario');
      }
    } finally {
      setLoading(false);
    }
  }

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
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Login')}>
              <MaterialIcons name="arrow-back" size={24} color={colors.yellow} />
            </TouchableOpacity>
            <View style={styles.logoCircle}>
              <MaterialIcons name="person-add" size={34} color={colors.black} />
            </View>
          </View>

          <Text style={styles.title}>Criar conta</Text>
          <Text style={styles.subtitle}>Complete seu cadastro para reservar veiculos</Text>

          <View style={styles.form}>
            <FormField
              icon="person"
              placeholder="Nome completo"
              value={name}
              onChangeText={setName}
              error={errors.nome}
            />

            <FormField
              icon="email"
              placeholder="E-mail"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            <FormField
              icon="calendar-today"
              placeholder="Data de nascimento (DD/MM/AAAA)"
              value={birth_date}
              onChangeText={setBirthDate}
              keyboardType="numeric"
              maxLength={10}
              error={errors.birth_date}
            />

            <FormField
              icon="phone"
              placeholder="(99) 99999-9999"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={15}
              error={errors.telefone}
            />

            <FormField
              icon="wc"
              placeholder="Genero"
              value={genero}
              onChangeText={setGenero}
              error={errors.genero}
            />

            <View style={[styles.inputContainer, errors.senha && styles.inputContainerError]}>
              <MaterialIcons name="lock" size={20} color={colors.yellow} style={styles.inputIcon} />
              <Input
                placeholder="Senha"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showSenha}
                style={styles.input}
              />
              <TouchableOpacity onPress={() => setShowSenha(!showSenha)} style={styles.eyeIcon}>
                <MaterialIcons
                  name={showSenha ? 'visibility' : 'visibility-off'}
                  size={22}
                  color={colors.orange}
                />
              </TouchableOpacity>
            </View>
            <ErrorMessage message={errors.senha} />

            <Botao txtBtn="Cadastrar" onPress={handleCadastro} loading={loading} />

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Ja tem uma conta? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginLink}>Faca login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FormField({ icon, error, ...inputProps }) {
  return (
    <>
      <View style={[styles.inputContainer, error && styles.inputContainerError]}>
        <MaterialIcons name={icon} size={20} color={colors.yellow} style={styles.inputIcon} />
        <Input {...inputProps} style={styles.input} />
      </View>
      <ErrorMessage message={error} />
    </>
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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 24,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  logoCircle: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  title: {
    color: colors.white,
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.lightGray,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 26,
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
    marginBottom: 5,
    position: 'relative',
  },
  inputContainerError: {
    borderColor: colors.danger,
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
    paddingRight: 42,
  },
  eyeIcon: {
    padding: 8,
    position: 'absolute',
    right: 6,
    top: 7,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 30,
    marginTop: 22,
  },
  loginText: {
    color: colors.gray,
    fontSize: 14,
  },
  loginLink: {
    color: colors.yellow,
    fontSize: 14,
    fontWeight: '900',
  },
});
