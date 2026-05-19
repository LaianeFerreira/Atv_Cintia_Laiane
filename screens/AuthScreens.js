import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../components/Theme';
import { CustomInput, CustomButton, AppHeader, GWLogo } from '../components/CommonComponents';
import { 
  validateEmail, 
  validateCPF, 
  validatePhone, 
  validateDate, 
  maskCPF, 
  maskPhone, 
  maskDate 
} from '../utils/validators';
import { Ionicons } from '@expo/vector-icons';

// ==========================================
// 1. LOGIN SCREEN
// ==========================================
export const LoginScreen = () => {
  const { login, navigate } = useApp();
  const [emailOrUser, setEmailOrUser] = useState('');
  const [password, setPassword] = useState('');
  
  // Field errors
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const fieldErrors = {};
    if (!emailOrUser.trim()) {
      fieldErrors.email = 'E-mail ou nome de usuário é obrigatório.';
    }
    if (!password) {
      fieldErrors.password = 'Senha é obrigatória.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setLoading(true);
    const result = await login(emailOrUser.trim(), password);
    setLoading(false);

    if (!result.success) {
      Alert.alert('Erro de Autenticação', result.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.container}>
      <View style={styles.authHeader}>
        <GWLogo size={90} />
        <Text style={styles.authTitle}>GoldenWear</Text>
        <Text style={styles.authSubtitle}>Cintia & Laiane Boutique</Text>
      </View>

      <View style={styles.formCard}>
        <CustomInput
          label="E-mail ou Usuário DummyJSON"
          placeholder="exemplo@email.com ou emilys"
          value={emailOrUser}
          onChangeText={(val) => {
            setEmailOrUser(val);
            if (errors.email) setErrors({ ...errors, email: null });
          }}
          error={errors.email}
          icon="user"
          autoCapitalize="none"
        />

        <CustomInput
          label="Senha"
          placeholder="Digite sua senha"
          value={password}
          onChangeText={(val) => {
            setPassword(val);
            if (errors.password) setErrors({ ...errors, password: null });
          }}
          secureTextEntry
          error={errors.password}
          icon="lock"
        />

        <TouchableOpacity 
          style={styles.forgotBtn} 
          onPress={() => navigate('RecoverPassword')}
        >
          <Text style={styles.forgotText}>Esqueci minha senha</Text>
        </TouchableOpacity>

        <CustomButton
          title={loading ? "Entrando..." : "Entrar"}
          onPress={handleLogin}
          type="primary"
          disabled={loading}
        />

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialBtn} onPress={() => Alert.alert('Login Social', 'Autenticação via Google indisponível no ambiente de testes.')}>
            <Ionicons name="logo-google" size={18} color={COLORS.text} />
            <Text style={styles.socialBtnText}>Google</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} onPress={() => Alert.alert('Login Social', 'Autenticação via Apple indisponível no ambiente de testes.')}>
            <Ionicons name="logo-apple" size={18} color={COLORS.text} />
            <Text style={styles.socialBtnText}>Apple</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Não tem uma conta? </Text>
        <TouchableOpacity onPress={() => navigate('Register')}>
          <Text style={styles.footerLink}>Criar conta</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ==========================================
// 2. RECOVER PASSWORD SCREEN
// ==========================================
export const RecoverPasswordScreen = () => {
  const { navigate } = useApp();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(null);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleRecover = () => {
    const error = validateEmail(email.trim());
    if (error) {
      setEmailError(error);
      return;
    }
    
    setEmailError(null);
    setSentSuccess(true);
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.container}>
      <AppHeader title="Recuperar Senha" showBack />
      
      <View style={[styles.formCard, { marginTop: 32 }]}>
        <Text style={styles.sectionDesc}>
          Digite seu e-mail cadastrado para receber o link de redefinição de senha.
        </Text>

        {!sentSuccess ? (
          <>
            <CustomInput
              label="E-mail cadastrado"
              placeholder="seu@email.com"
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                if (emailError) setEmailError(null);
              }}
              error={emailError}
              icon="mail"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <CustomButton
              title="Enviar link de redefinição"
              onPress={handleRecover}
              type="primary"
            />
          </>
        ) : (
          <View style={styles.successContainer}>
            <View style={styles.successHeader}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
              <Text style={styles.successTitle}>E-mail enviado!</Text>
            </View>
            <Text style={styles.successDesc}>
              Verifique sua caixa de entrada e siga as instruções enviadas para o endereço {email}.
            </Text>
          </View>
        )}

        <TouchableOpacity 
          style={styles.backToLogin} 
          onPress={() => {
            setSentSuccess(false);
            setEmail('');
            navigate('Login');
          }}
        >
          <Ionicons name="arrow-back" size={16} color={COLORS.textMuted} />
          <Text style={styles.backToLoginText}>Voltar ao login</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ==========================================
// 3. REGISTER SCREEN
// ==========================================
export const RegisterScreen = () => {
  const { registerUser, navigate } = useApp();
  
  // Fields state
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState({});

  const handleRegister = async () => {
    const fieldErrors = {};

    // 1. Null/empty validations
    if (!name.trim()) fieldErrors.name = 'Nome completo é obrigatório.';
    
    // 2. Format validations
    const emailErr = validateEmail(email.trim());
    if (emailErr) fieldErrors.email = emailErr;

    const cpfErr = validateCPF(cpf);
    if (cpfErr) fieldErrors.cpf = cpfErr;

    const phoneErr = validatePhone(phone);
    if (phoneErr) fieldErrors.phone = phoneErr;

    const dobErr = validateDate(dob);
    if (dobErr) fieldErrors.dob = dobErr;

    if (!password) {
      fieldErrors.password = 'Senha é obrigatória.';
    } else if (password.length < 6) {
      fieldErrors.password = 'A senha deve conter no mínimo 6 caracteres.';
    }

    if (!confirmPassword) {
      fieldErrors.confirmPassword = 'Confirmação de senha é obrigatória.';
    } else if (password !== confirmPassword) {
      fieldErrors.confirmPassword = 'As senhas não coincidem.';
    }

    if (!acceptTerms) {
      fieldErrors.terms = 'Você deve aceitar os termos de uso para prosseguir.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      // Alert the first validation error
      Alert.alert('Erro de Cadastro', Object.values(fieldErrors)[0]);
      return;
    }

    setErrors({});
    const userData = {
      name: name.trim(),
      cpf: cpf.replace(/[^\d]/g, ''),
      email: email.trim().toLowerCase(),
      phone: phone.replace(/[^\d]/g, ''),
      dob,
      password
    };

    const result = await registerUser(userData);
    if (result.success) {
      Alert.alert(
        'Cadastro Realizado',
        'Sua conta na GoldenWear foi criada com sucesso! Faça login para continuar.',
        [{ text: 'OK', onPress: () => navigate('Login') }]
      );
    } else {
      Alert.alert('Erro de Cadastro', result.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.container}>
      <AppHeader title="Criar Conta" showBack />
      
      <View style={[styles.formCard, { marginTop: 16, marginBottom: 32 }]}>
        <CustomInput
          label="Nome completo"
          placeholder="Ex: João da Silva"
          value={name}
          onChangeText={(val) => {
            setName(val);
            if (errors.name) setErrors({ ...errors, name: null });
          }}
          error={errors.name}
          icon="user"
        />

        <CustomInput
          label="CPF"
          placeholder="000.000.000-00"
          value={cpf}
          onChangeText={(val) => {
            const masked = maskCPF(val);
            setCpf(masked);
            if (errors.cpf) setErrors({ ...errors, cpf: null });
          }}
          error={errors.cpf}
          keyboardType="numeric"
          icon="credit-card"
        />

        <CustomInput
          label="E-mail"
          placeholder="seu@email.com"
          value={email}
          onChangeText={(val) => {
            setEmail(val);
            if (errors.email) setErrors({ ...errors, email: null });
          }}
          error={errors.email}
          keyboardType="email-address"
          icon="mail"
          autoCapitalize="none"
        />

        <CustomInput
          label="Telefone"
          placeholder="(11) 99999-9999"
          value={phone}
          onChangeText={(val) => {
            const masked = maskPhone(val);
            setPhone(masked);
            if (errors.phone) setErrors({ ...errors, phone: null });
          }}
          error={errors.phone}
          keyboardType="phone-pad"
          icon="phone"
        />

        <CustomInput
          label="Data de nascimento"
          placeholder="DD/MM/AAAA"
          value={dob}
          onChangeText={(val) => {
            const masked = maskDate(val);
            setDob(masked);
            if (errors.dob) setErrors({ ...errors, dob: null });
          }}
          error={errors.dob}
          keyboardType="numeric"
          icon="calendar"
        />

        <CustomInput
          label="Senha (mínimo 6 caracteres)"
          placeholder="Crie uma senha"
          value={password}
          onChangeText={(val) => {
            setPassword(val);
            if (errors.password) setErrors({ ...errors, password: null });
          }}
          secureTextEntry
          error={errors.password}
          icon="lock"
        />

        <CustomInput
          label="Confirmar senha"
          placeholder="Confirme sua senha"
          value={confirmPassword}
          onChangeText={(val) => {
            setConfirmPassword(val);
            if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null });
          }}
          secureTextEntry
          error={errors.confirmPassword}
          icon="shield"
        />

        {/* Custom Checkbox */}
        <TouchableOpacity 
          style={styles.checkboxRow} 
          onPress={() => {
            setAcceptTerms(!acceptTerms);
            if (errors.terms) setErrors({ ...errors, terms: null });
          }}
          activeOpacity={0.8}
        >
          <View style={[
            styles.checkbox, 
            acceptTerms && styles.checkboxChecked,
            errors.terms && styles.checkboxError
          ]}>
            {acceptTerms && <Ionicons name="checkmark" size={14} color={COLORS.text} />}
          </View>
          <Text style={styles.checkboxLabel}>
            Aceito os termos de uso e política de privacidade.
          </Text>
        </TouchableOpacity>

        <CustomButton
          title="Criar conta"
          onPress={handleRegister}
          type="primary"
          style={{ marginTop: 16 }}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  authHeader: {
    alignItems: 'center',
    paddingVertical: 36,
  },
  authTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 8,
  },
  authSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    marginHorizontal: 10,
    color: COLORS.textMuted,
    fontSize: 12,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 12,
    width: '48%',
  },
  socialBtnText: {
    marginLeft: 8,
    fontWeight: 'bold',
    fontSize: 14,
    color: COLORS.text,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  footerLink: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  sectionDesc: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginBottom: 20,
    lineHeight: 20,
    textAlign: 'center',
  },
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  backToLoginText: {
    marginLeft: 6,
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  successContainer: {
    backgroundColor: '#E8F5E9',
    borderColor: '#C8E6C9',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  successTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginLeft: 8,
  },
  successDesc: {
    fontSize: 13,
    color: '#388E3C',
    lineHeight: 18,
  },
  // Checkbox
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    paddingRight: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#F3F4F6',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accent,
  },
  checkboxError: {
    borderColor: COLORS.error,
  },
  checkboxLabel: {
    fontSize: 13,
    color: COLORS.text,
    flex: 1,
    lineHeight: 18,
  }
});
