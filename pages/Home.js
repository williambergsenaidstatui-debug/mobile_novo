// pages/Home.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Container from '../components/Container';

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

const navItems = [
  { key: 'home', label: 'Inicio', icon: 'home' },
  { key: 'buscar', label: 'Buscar', icon: 'search' },
  { key: 'reservas', label: 'Reservas', icon: 'event-available' },
  { key: 'favoritos', label: 'Favoritos', icon: 'favorite' },
  { key: 'perfil', label: 'Perfil', icon: 'person' },
];

const sidebarItems = [
  { key: 'home', label: 'Painel', icon: 'dashboard' },
  { key: 'buscar', label: 'Carros', icon: 'directions-car' },
  { key: 'reservas', label: 'Minhas reservas', icon: 'event-note' },
  { key: 'favoritos', label: 'Favoritos', icon: 'star' },
  { key: 'perfil', label: 'Minha conta', icon: 'account-circle' },
];

export default function Home({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('home');
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [carros, setCarros] = useState([]);
  const [usuario, setUsuario] = useState(null);
  const [loadingCarros, setLoadingCarros] = useState(false);
  const [erroCarros, setErroCarros] = useState('');

  const token = route?.params?.token;
  const email = route?.params?.email;

  useEffect(() => {
    buscarCarros();
    if (token) {
      buscarUsuario(token);
    }
  }, []);

  const buscarCarros = async () => {
    setLoadingCarros(true);
    setErroCarros('');

    try {
      const response = await axios.get(`${API_URL}/todos_carros`, {
        headers: API_HEADERS,
      });

      if (response.data?.erro === 's') {
        setErroCarros(response.data?.msg || 'Nao foi possivel carregar os carros.');
        return;
      }

      setCarros(response.data?.carros || response.data?.carro || []);
    } catch (error) {
      console.log('ERRO CARROS', error.response?.data || error.message);
      setErroCarros('Nao foi possivel conectar ao servidor.');
    } finally {
      setLoadingCarros(false);
    }
  };

  const buscarUsuario = async (tokenUsuario) => {
    try {
      const response = await axios.get(`${API_URL}/busca_usuario`, {
        params: { token: tokenUsuario },
        headers: API_HEADERS,
      });

      if (response.data?.erro === 'n') {
        setUsuario(response.data?.usuario || null);
      }
    } catch (error) {
      console.log('ERRO USUARIO', error.response?.data || error.message);
    }
  };

  const handleLogout = () => {
    setSidebarVisible(false);
    navigation.replace('Login');
  };

  const selectTab = (key) => {
    setActiveTab(key);
    setSidebarVisible(false);
  };

  const activeLabel = navItems.find((item) => item.key === activeTab)?.label || 'Inicio';

  const renderContent = () => {
    if (activeTab === 'buscar') {
      return (
        <>
          <Text style={styles.sectionTitle}>Carros disponiveis</Text>
          <ApiState loading={loadingCarros} error={erroCarros} onRetry={buscarCarros} />
          {!loadingCarros && !erroCarros && carros.map((carro) => (
            <CarCard key={carro.id} carro={carro} />
          ))}
          {!loadingCarros && !erroCarros && carros.length === 0 && (
            <InfoCard icon="directions-car" title="Nenhum carro" text="A API respondeu, mas ainda nao existem carros cadastrados." />
          )}
        </>
      );
    }

    if (activeTab === 'reservas') {
      return (
        <>
          <Text style={styles.sectionTitle}>Minhas reservas</Text>
          <InfoCard icon="event-available" title="Reserva ativa" text="Retirada hoje as 14:00 - Unidade Centro" />
          <InfoCard icon="history" title="Historico" text="Voce ainda nao possui reservas finalizadas." />
        </>
      );
    }

    if (activeTab === 'favoritos') {
      return (
        <>
          <Text style={styles.sectionTitle}>Favoritos</Text>
        <CarCard carro={carros[0]} />
          <InfoCard icon="notifications" title="Alerta de preco" text="Salve carros para acompanhar novas ofertas." />
        </>
      );
    }

    if (activeTab === 'perfil') {
      return (
        <>
          <Text style={styles.sectionTitle}>Perfil</Text>
          <InfoCard
            icon="person"
            title={usuario?.nome || 'Usuario'}
            text={usuario?.email || email || 'Dados pessoais, documentos e pagamentos.'}
          />
          {usuario?.telefone && (
            <InfoCard icon="phone" title="Telefone" text={usuario.telefone} />
          )}
          <TouchableOpacity style={styles.secondaryButton} onPress={handleLogout}>
            <MaterialIcons name="logout" size={20} color={colors.black} />
            <Text style={styles.secondaryButtonText}>Sair da conta</Text>
          </TouchableOpacity>
        </>
      );
    }

    return (
      <>
        <View style={styles.hero}>
          <View style={styles.heroText}>
          <Text style={styles.heroEyebrow}>Aluguel de carros</Text>
            <Text style={styles.heroTitle}>{email ? 'Bem-vindo de volta.' : 'Escolha, reserve e dirija.'}</Text>
            <Text style={styles.heroSubtitle}>
              {email || 'Ofertas com retirada rapida, suporte local e carros revisados.'}
            </Text>
          </View>
          <View style={styles.heroIcon}>
            <MaterialIcons name="local-taxi" size={56} color={colors.black} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Atalhos</Text>
        <View style={styles.quickGrid}>
          <QuickAction icon="search" label="Buscar" onPress={() => selectTab('buscar')} />
          <QuickAction icon="event" label="Reservas" onPress={() => selectTab('reservas')} />
          <QuickAction icon="star" label="Favoritos" onPress={() => selectTab('favoritos')} />
        </View>

        <Text style={styles.sectionTitle}>Destaques</Text>
        <ApiState loading={loadingCarros} error={erroCarros} onRetry={buscarCarros} />
        {!loadingCarros && !erroCarros && carros.slice(0, 2).map((carro) => (
          <CarCard key={carro.id} carro={carro} />
        ))}
        {!loadingCarros && !erroCarros && carros.length === 0 && (
          <InfoCard icon="directions-car" title="Frota vazia" text="Cadastre carros no Laravel para eles aparecerem aqui." />
        )}
      </>
    );
  };

  return (
    <Container>
      <StatusBar backgroundColor={colors.black} barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => setSidebarVisible(true)}>
          <MaterialIcons name="menu" size={26} color={colors.yellow} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Drive Rent</Text>
          <Text style={styles.headerSubtitle}>{activeLabel}</Text>
        </View>

        <TouchableOpacity style={styles.iconButton} onPress={() => selectTab('perfil')}>
          <MaterialIcons name="person" size={24} color={colors.yellow} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderContent()}
      </ScrollView>

      <View style={styles.bottomNav}>
        {navItems.map((item) => {
          const active = activeTab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.navItem, active && styles.navItemActive]}
              onPress={() => selectTab(item.key)}
            >
              <MaterialIcons
                name={item.icon}
                size={24}
                color={active ? colors.black : colors.gray}
              />
              <Text style={[styles.navText, active && styles.navTextActive]}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Modal
        visible={sidebarVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSidebarVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setSidebarVisible(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.sidebar}>
                <View style={styles.sidebarBrand}>
                  <View style={styles.sidebarLogo}>
                    <MaterialIcons name="directions-car" size={30} color={colors.black} />
                  </View>
                  <View>
                    <Text style={styles.sidebarTitle}>Drive Rent</Text>
                    <Text style={styles.sidebarSubtitle}>Menu principal</Text>
                  </View>
                </View>

                {sidebarItems.map((item) => {
                  const active = activeTab === item.key;
                  return (
                    <TouchableOpacity
                      key={item.key}
                      style={[styles.sidebarItem, active && styles.sidebarItemActive]}
                      onPress={() => selectTab(item.key)}
                    >
                      <MaterialIcons
                        name={item.icon}
                        size={22}
                        color={active ? colors.black : colors.lightGray}
                      />
                      <Text style={[styles.sidebarText, active && styles.sidebarTextActive]}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}

                <View style={styles.sidebarFooter}>
                  <TouchableOpacity style={styles.logoutFullButton} onPress={handleLogout}>
                    <MaterialIcons name="logout" size={20} color={colors.black} />
                    <Text style={styles.logoutFullButtonText}>Sair</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </Container>
  );
}

function QuickAction({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <MaterialIcons name={icon} size={26} color={colors.black} />
      <Text style={styles.quickActionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function ApiState({ loading, error, onRetry }) {
  if (loading) {
    return (
      <View style={styles.apiState}>
        <ActivityIndicator color={colors.yellow} />
        <Text style={styles.apiStateText}>Carregando carros...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <TouchableOpacity style={styles.apiState} onPress={onRetry}>
        <MaterialIcons name="refresh" size={22} color={colors.orange} />
        <Text style={styles.apiStateText}>{error}</Text>
      </TouchableOpacity>
    );
  }

  return null;
}

function CarCard({ carro }) {
  const name = carro?.modelo || 'Carro indisponivel';
  const price = carro?.valor ? `R$ ${Number(carro.valor).toFixed(2)}/dia` : 'Consultar';
  const tag = carro?.fabricante || carro?.tipo_gasolina || 'Frota';

  return (
    <View style={styles.carCard}>
      <View style={styles.carIcon}>
        <MaterialIcons name="directions-car" size={34} color={colors.black} />
      </View>
      <View style={styles.carInfo}>
        <Text style={styles.carName}>{name}</Text>
        <Text style={styles.carTag}>{tag}</Text>
      </View>
      <Text style={styles.carPrice}>{price}</Text>
    </View>
  );
}

function InfoCard({ icon, title, text }) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.infoIcon}>
        <MaterialIcons name={icon} size={24} color={colors.orange} />
      </View>
      <View style={styles.infoTextBox}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderBottomColor: colors.graphite,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -20,
    marginTop: -20,
    paddingBottom: 14,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: colors.yellow,
    fontSize: 12,
    marginTop: 2,
  },
  scrollContent: {
    paddingBottom: 96,
    paddingTop: 18,
  },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 24,
    padding: 18,
  },
  heroText: {
    flex: 1,
    paddingRight: 12,
  },
  heroEyebrow: {
    color: colors.yellow,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 32,
  },
  heroSubtitle: {
    color: colors.lightGray,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 10,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    height: 90,
    justifyContent: 'center',
    width: 90,
  },
  sectionTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  quickAction: {
    alignItems: 'center',
    backgroundColor: colors.orange,
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
    minHeight: 88,
    padding: 10,
  },
  quickActionText: {
    color: colors.black,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
    textAlign: 'center',
  },
  apiState: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
    padding: 14,
  },
  apiStateText: {
    color: colors.lightGray,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 10,
    textAlign: 'center',
  },
  carCard: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 14,
  },
  carIcon: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    height: 58,
    justifyContent: 'center',
    marginRight: 12,
    width: 58,
  },
  carInfo: {
    flex: 1,
  },
  carName: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  carTag: {
    color: colors.gray,
    fontSize: 12,
    marginTop: 4,
  },
  carPrice: {
    color: colors.orange,
    fontSize: 14,
    fontWeight: '900',
  },
  infoCard: {
    alignItems: 'center',
    backgroundColor: colors.charcoal,
    borderColor: colors.graphite,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 16,
  },
  infoIcon: {
    alignItems: 'center',
    backgroundColor: colors.graphite,
    borderRadius: 8,
    height: 46,
    justifyContent: 'center',
    marginRight: 12,
    width: 46,
  },
  infoTextBox: {
    flex: 1,
  },
  infoTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  infoText: {
    color: colors.lightGray,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
    paddingVertical: 14,
  },
  secondaryButtonText: {
    color: colors.black,
    fontSize: 15,
    fontWeight: '900',
    marginLeft: 8,
  },
  bottomNav: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderTopColor: colors.graphite,
    borderTopWidth: 1,
    bottom: 0,
    elevation: 10,
    flexDirection: 'row',
    justifyContent: 'space-around',
    left: 0,
    paddingHorizontal: 6,
    paddingVertical: 8,
    position: 'absolute',
    right: 0,
  },
  navItem: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    minHeight: 54,
    justifyContent: 'center',
    paddingVertical: 6,
  },
  navItemActive: {
    backgroundColor: colors.yellow,
  },
  navText: {
    color: colors.gray,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
  },
  navTextActive: {
    color: colors.black,
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    flex: 1,
  },
  sidebar: {
    backgroundColor: colors.black,
    borderRightColor: colors.graphite,
    borderRightWidth: 1,
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 34,
    width: 292,
  },
  sidebarBrand: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 26,
  },
  sidebarLogo: {
    alignItems: 'center',
    backgroundColor: colors.yellow,
    borderRadius: 8,
    height: 52,
    justifyContent: 'center',
    marginRight: 12,
    width: 52,
  },
  sidebarTitle: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '900',
  },
  sidebarSubtitle: {
    color: colors.gray,
    fontSize: 12,
    marginTop: 3,
  },
  sidebarItem: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  sidebarItemActive: {
    backgroundColor: colors.yellow,
  },
  sidebarText: {
    color: colors.lightGray,
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 12,
  },
  sidebarTextActive: {
    color: colors.black,
  },
  sidebarFooter: {
    borderTopColor: colors.graphite,
    borderTopWidth: 1,
    marginTop: 'auto',
    paddingBottom: 24,
    paddingTop: 16,
  },
  logoutFullButton: {
    alignItems: 'center',
    backgroundColor: colors.orange,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  logoutFullButtonText: {
    color: colors.black,
    fontSize: 15,
    fontWeight: '900',
    marginLeft: 8,
  },
});
