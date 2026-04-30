// pages/inicio.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const MOCK_API_URL = 'https://68e447c28e116898997b7339.mockapi.io/teste/user';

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

export default function Inicio({ navigation }) {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    buscarUsuarios();
  }, []);

  async function buscarUsuarios(isRefresh = false) {
    console.log('Inicio: buscando usuarios na MockAPI...');

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setErro('');

    try {
      const response = await axios.get(MOCK_API_URL);
      console.log('Inicio: resposta da MockAPI', response.data);
      console.log('Inicio: total de usuarios', response.data?.length || 0);
      setUsuarios(response.data || []);
    } catch (error) {
      console.log('ERRO MOCKAPI', error.response?.data || error.message);
      setErro('Nao foi possivel carregar os usuarios.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const renderItem = ({ item }) => (
    <Pressable
      style={styles.row}
      onPress={() => {
        console.log('Inicio: usuario selecionado', item);
        setUsuarioSelecionado(item);
      }}
    >
      <View style={styles.cellName}>
        <Text style={styles.cellTitle} numberOfLines={1}>
          {item.name || item.nome || 'Sem nome'}
        </Text>
        <Text style={styles.cellSubtitle} numberOfLines={1}>
          ID {item.id}
        </Text>
      </View>

      <Text style={styles.cellEmail} numberOfLines={1}>
        {item.email || 'Sem email'}
      </Text>

      <MaterialIcons name="chevron-right" size={22} color={colors.orange} />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={colors.black} barStyle="light-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>API TESTE</Text>
          <Text style={styles.title}>Tabela de usuarios</Text>
        </View>

        <TouchableOpacity style={styles.iconButton} onPress={() => buscarUsuarios()}>
          <MaterialIcons name="refresh" size={24} color={colors.yellow} />
        </TouchableOpacity>
      </View>

      <View style={styles.apiBox}>
        <MaterialIcons name="cloud-done" size={20} color={colors.orange} />
        <Text style={styles.apiText} numberOfLines={1}>
          {MOCK_API_URL}
        </Text>
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, styles.tableHeaderName]}>Nome</Text>
        <Text style={styles.tableHeaderText}>Email</Text>
      </View>

      {loading ? (
        <View style={styles.stateBox}>
          <ActivityIndicator color={colors.yellow} />
          <Text style={styles.stateText}>Carregando dados...</Text>
        </View>
      ) : erro ? (
        <TouchableOpacity style={styles.stateBox} onPress={() => buscarUsuarios()}>
          <MaterialIcons name="error-outline" size={24} color={colors.danger} />
          <Text style={styles.stateText}>{erro}</Text>
        </TouchableOpacity>
      ) : (
        <FlatList
          data={usuarios}
          renderItem={renderItem}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => buscarUsuarios(true)}
              tintColor={colors.yellow}
            />
          }
          ListEmptyComponent={
            <View style={styles.stateBox}>
              <MaterialIcons name="table-rows" size={24} color={colors.orange} />
              <Text style={styles.stateText}>Nenhum usuario encontrado.</Text>
            </View>
          }
        />
      )}

      <View style={styles.footerNav}>
        <TouchableOpacity style={styles.footerItemActive}>
          <MaterialIcons name="table-chart" size={24} color={colors.black} />
          <Text style={styles.footerTextActive}>Inicio</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerItem} onPress={() => navigation.navigate('Home')}>
          <MaterialIcons name="directions-car" size={24} color={colors.gray} />
          <Text style={styles.footerText}>Carros</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerItem} onPress={() => navigation.replace('Login')}>
          <MaterialIcons name="logout" size={24} color={colors.gray} />
          <Text style={styles.footerText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={!!usuarioSelecionado}
        transparent
        animationType="fade"
        onRequestClose={() => setUsuarioSelecionado(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <MaterialIcons name="person" size={32} color={colors.black} />
            </View>

            <Text style={styles.modalTitle}>
              {usuarioSelecionado?.name || usuarioSelecionado?.nome || 'Usuario'}
            </Text>
            <Text style={styles.modalText}>{usuarioSelecionado?.email || 'Sem email'}</Text>
            <Text style={styles.modalText}>ID {usuarioSelecionado?.id}</Text>

            <TouchableOpacity style={styles.closeButton} onPress={() => setUsuarioSelecionado(null)}>
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.black,
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingTop: 22,
  },
  eyebrow: {
    color: colors.yellow,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 5,
  },
  title: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '900',
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  apiBox: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 12,
  },
  apiText: {
    color: colors.lightGray,
    flex: 1,
    fontSize: 12,
    marginLeft: 8,
  },
  tableHeader: {
    alignItems: 'center',
    backgroundColor: colors.orange,
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 8,
    minHeight: 44,
    paddingHorizontal: 14,
  },
  tableHeaderText: {
    color: colors.black,
    flex: 1,
    fontSize: 13,
    fontWeight: '900',
  },
  tableHeaderName: {
    flex: 0.85,
  },
  listContent: {
    paddingBottom: 92,
  },
  row: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    minHeight: 68,
    paddingHorizontal: 14,
  },
  cellName: {
    flex: 0.85,
    paddingRight: 8,
  },
  cellTitle: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  cellSubtitle: {
    color: colors.gray,
    fontSize: 11,
    marginTop: 4,
  },
  cellEmail: {
    color: colors.lightGray,
    flex: 1,
    fontSize: 13,
    paddingRight: 6,
  },
  stateBox: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
    padding: 16,
  },
  stateText: {
    color: colors.lightGray,
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 10,
    textAlign: 'center',
  },
  footerNav: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderTopColor: colors.graphite,
    borderTopWidth: 1,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    left: 0,
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: 'absolute',
    right: 0,
  },
  footerItem: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    minHeight: 54,
    justifyContent: 'center',
  },
  footerItemActive: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    flex: 1,
    minHeight: 54,
    justifyContent: 'center',
  },
  footerText: {
    color: colors.gray,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },
  footerTextActive: {
    color: colors.black,
    fontSize: 11,
    fontWeight: '900',
    marginTop: 3,
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    padding: 22,
    width: '100%',
  },
  modalIcon: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    height: 58,
    justifyContent: 'center',
    marginBottom: 14,
    width: 58,
  },
  modalTitle: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalText: {
    color: colors.lightGray,
    fontSize: 14,
    marginBottom: 6,
    textAlign: 'center',
  },
  closeButton: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    marginTop: 16,
    paddingVertical: 13,
    width: '100%',
  },
  closeButtonText: {
    color: colors.black,
    fontSize: 15,
    fontWeight: '900',
  },
});
