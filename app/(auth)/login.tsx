import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import {
  ArrowLeft,
  ShieldCheck,
  Smartphone,
  Eye,
  EyeOff,
  MessageSquare,
} from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';

import { useAppStore } from '../../src/store/useAppStore';
import { KodaMascot } from '../../src/components/KodaMascot';
import { playIncorrectSound } from '../../src/utils/soundEffects';
import { useTheme } from '../../src/theme/useTheme';
import { FadeTransitionView } from '../../src/components/FadeTransitionView';
import { TechIcon } from '../../src/components/TechIcon';
import { KodaFeedbackModal } from '../../src/components/KodaFeedbackModal';
import { KodaLogoWhite } from '../../src/components/KodaLogoWhite';
import {
  registerWithEmailPassword,
  loginWithEmailPassword,
  authenticateWithEmailPassword,
  sendPasswordResetEmail,
  sendPhoneVerificationCode,
  verifyPhoneVerificationCode,
  signInWithGoogleNative,
  signInWithGoogleIdToken,
  formatPhoneNumber,
  validateRealEmail,
  isEmailRegisteredInDatabase,
  GOOGLE_ANDROID_CLIENT_ID,
  GOOGLE_WEB_CLIENT_ID,
} from '../../src/services/authService';

WebBrowser.maybeCompleteAuthSession();

// Google Icon SVG (Figma Node 54:347)
const GoogleBrandIcon = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
    <Path
      d="M9 3.5795C10.3214 3.5795 11.5077 4.0336 12.4405 4.9254L15.0219 2.3441C13.4632 0.8918 11.4259 0 9 0C5.4818 0 2.4382 2.0168 0.9573 4.9573L3.9641 7.2895C4.6718 5.1627 6.6559 3.5795 9 3.5795Z"
      fill="#EA4335"
    />
    <Path
      d="M3.9641 10.7105C3.7841 10.1705 3.6818 9.5932 3.6818 9C3.6818 8.4068 3.7841 7.8295 3.9641 7.2895V4.9573H0.9573C0.3477 6.1725 0 7.5464 0 9C0 10.4536 0.3477 11.8275 0.9573 13.0427L3.9641 10.7105Z"
      fill="#FBBC05"
    />
    <Path
      d="M9 18C11.43 18 13.4673 17.1941 14.9564 15.82L12.0473 13.5618C11.2414 14.1018 10.2105 14.4209 9 14.4209C6.6559 14.4209 4.6718 12.8377 3.9641 10.7105H0.9573V13.0428C2.4382 15.9832 5.4818 18 9 18Z"
      fill="#34A853"
    />
    <Path
      d="M17.64 9.2045C17.64 8.5665 17.5827 7.9527 17.4764 7.364H9V10.8458H13.8436C13.635 11.9708 13.0009 12.924 12.0477 13.5622V15.8204H14.9568C16.6588 14.2534 17.64 11.9463 17.64 9.2045Z"
      fill="#4285F4"
    />
  </Svg>
);

// Green Shield Icon for 100% offline pill
const FigmaShieldCheckIcon = ({ size = 13 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 13 13" fill="none">
    <Path
      d="M4.87516 6.49974L5.95839 7.58311L8.12484 5.41637M10.8329 7.04167C10.8329 9.75009 8.93726 11.1043 6.68415 11.8897C6.56616 11.9297 6.43801 11.9278 6.32127 11.8843C4.06274 11.1043 2.1671 9.75009 2.1671 7.04167V3.24988C2.1671 3.10622 2.22416 2.96844 2.32573 2.86685C2.42731 2.76527 2.56507 2.7082 2.70871 2.7082C3.79194 2.7082 5.14597 2.05818 6.08837 1.23482C6.20312 1.13677 6.34908 1.0829 6.5 1.0829C6.65092 1.0829 6.79688 1.13677 6.91163 1.23482C7.85945 2.06359 9.20806 2.7082 10.2913 2.7082C10.4349 2.7082 10.5727 2.76527 10.6743 2.86685C10.7758 2.96844 10.8329 3.10622 10.8329 3.24988V7.04167Z"
      stroke="#147653"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

// Unified Screen Modes matching Figma Specifications
export type ScreenMode =
  | 'welcome'
  | 'signup' // Node 52:43 (Koda • Cadastro)
  | 'signin' // Node 54:313 (Koda • Entrar)
  | 'phone' // Node 54:360 (Koda • Entrar com número de telefone)
  | 'sms_verify' // Node 54:393 (Koda • Verificar código SMS)
  | 'forgot_password' // Node 61:25 (Koda • Esqueci minha senha)
  | 'diagnostic'; // 3-Step Interactive Assessment

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight, width: screenWidth } = Dimensions.get('window');
  const isTablet = screenWidth >= 600;

  // Proporções oficiais do Figma Node 16:44
  const heroHeight = isTablet
    ? Math.min(Math.round(screenHeight * 0.45), 380)
    : Math.min(Math.round(screenHeight * 0.46), 360);

  const logoTopOffset = Math.max(insets.top, Platform.OS === 'android' ? 28 : 24) + 6;
  const { isDark, colors } = useTheme();

  const {
    login,
    hydrateUserFromCloud,
    completeDiagnostic,
    setActiveCareerPath,
    setDailyGoalMinutes,
    isLoggedIn,
    user,
  } = useAppStore();

  const restoreCloudAndNavigate = async (userEmail?: string) => {
    try {
      await Promise.race([
        hydrateUserFromCloud(userEmail),
        new Promise<void>((resolve) => setTimeout(resolve, 2000)),
      ]);
    } catch {
      // Fallback silencioso caso offline
    }
    router.replace('/(tabs)');
  };

  const [mode, setMode] = useState<ScreenMode>('welcome');

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [sessionInfo, setSessionInfo] = useState<string | undefined>(undefined);

  // Loading & feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  // Diagnostic states
  const [diagStep, setDiagStep] = useState(0);
  const [step1Answer, setStep1Answer] = useState<number | null>(null);
  const [step2Answer, setStep2Answer] = useState<number | null>(null);
  const [step3Answer, setStep3Answer] = useState<number | null>(null);
  const [recommendedCourse, setRecommendedCourse] = useState<{ id: string; name: string; desc: string } | null>(null);

  // Modal de feedback acessível
  const [feedbackModal, setFeedbackModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: 'success' | 'error' | 'warning' | 'info';
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  // Google OAuth Hook oficial do Expo
  const [, googleAuthResponse, promptGoogleAsync] = Google.useAuthRequest({
    androidClientId: GOOGLE_ANDROID_CLIENT_ID || undefined,
    webClientId: GOOGLE_WEB_CLIENT_ID || undefined,
    scopes: ['profile', 'email'],
    extraParams: { prompt: 'select_account' },
  });

  // Se o estudante já possui perfil cadastrado ou está logado, entra direto nas abas
  useEffect(() => {
    if (isLoggedIn && (user?.hasCompletedDiagnostic || (user?.name && user.name.trim().length > 0))) {
      router.replace('/(tabs)');
    }
  }, [isLoggedIn, user]);

  // Timer para reenvio de SMS
  useEffect(() => {
    let timer: any;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  // Listener para retorno do Google OAuth Web
  useEffect(() => {
    if (googleAuthResponse?.type === 'success') {
      const { authentication, params } = googleAuthResponse;
      const idToken = authentication?.idToken || (params as any)?.id_token;
      const accessToken = authentication?.accessToken || (params as any)?.access_token;
      handleGoogleAuthSuccess(idToken, accessToken);
    } else if (googleAuthResponse?.type === 'error') {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Google Sign-In',
        message: 'Não foi possível autenticar com a conta Google.',
        type: 'error',
      });
    } else if (googleAuthResponse?.type === 'cancel' || googleAuthResponse?.type === 'dismiss') {
      setIsSubmitting(false);
    }
  }, [googleAuthResponse]);

  // Disparo do Seletor de Contas Google
  const handleGoogleSignInPress = async () => {
    // 1. Tenta acionar Google Play Services nativo (APK Android)
    try {
      const nativeRes = await signInWithGoogleNative();
      if (nativeRes.success && nativeRes.user) {
        login(nativeRes.user.name, nativeRes.user.email || '');
        await restoreCloudAndNavigate(nativeRes.user.email || '');
        return;
      }
    } catch {
      // Prossegue para fluxo web se estiver no Expo Go
    }

    // 2. Fluxo OAuth navegador
    try {
      setIsSubmitting(true);
      await promptGoogleAsync();
    } catch {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Google Sign-In',
        message: 'Não foi possível abrir o seletor de contas do Google.',
        type: 'warning',
      });
    }
  };

  // Sucesso na autenticação Google
  const handleGoogleAuthSuccess = async (idToken?: string, accessToken?: string) => {
    setIsSubmitting(true);
    try {
      let studentName = '';
      let studentEmail = '';

      if (idToken) {
        const fbRes = await signInWithGoogleIdToken(idToken);
        if (fbRes.success && fbRes.user) {
          studentName = fbRes.user.name;
          studentEmail = fbRes.user.email || '';
        }
      }

      if (!studentEmail && accessToken) {
        const profileRes = await fetch('https://www.googleapis.com/userinfo/v2/me', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (profileRes.ok) {
          const profile = await profileRes.json();
          studentName = profile.name || profile.given_name || 'Estudante Google';
          studentEmail = profile.email || '';
        }
      }

      setIsSubmitting(false);

      if (studentEmail) {
        login(studentName || 'Estudante Google', studentEmail);
        await restoreCloudAndNavigate(studentEmail);
      } else {
        playIncorrectSound();
        setFeedbackModal({
          visible: true,
          title: 'Conta não validada',
          message: 'Não foi possível confirmar os dados da sua conta Google.',
          type: 'error',
        });
      }
    } catch {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Erro de Autenticação',
        message: 'Ocorreu uma falha ao sincronizar com o Firebase.',
        type: 'error',
      });
    }
  };

  const showEmailAlreadyExistsModal = (targetEmail: string) => {
    setFeedbackModal({
      visible: true,
      title: 'E-mail Já Cadastrado',
      message:
        'Este e-mail já possui uma conta no Koda! Você pode entrar com sua senha cadastrada ou solicitar redefinição.',
      type: 'warning',
      confirmText: 'ENTRAR COM SENHA',
      cancelText: 'REDEFINIR SENHA',
      onConfirm: () => {
        setFeedbackModal((prev) => ({ ...prev, visible: false }));
        setMode('signin');
      },
      onCancel: async () => {
        setFeedbackModal((prev) => ({ ...prev, visible: false }));
        const resetRes = await sendPasswordResetEmail(targetEmail);
        setFeedbackModal({
          visible: true,
          title: resetRes.success ? 'E-mail Enviado' : 'Atenção',
          message: resetRes.message,
          type: resetRes.success ? 'success' : 'error',
          confirmText: 'OK',
          onConfirm: () => setFeedbackModal((prev) => ({ ...prev, visible: false })),
        });
      },
    });
  };

  // 1. KODA - CADASTRO: Criar Conta com Validação Estrita (Node 52:43)
  const handleCreateAccount = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setFeedbackModal({
        visible: true,
        title: 'Informe seu Nome',
        message: 'Por favor, digite como podemos te chamar.',
        type: 'warning',
      });
      return;
    }

    const emailValidation = validateRealEmail(cleanEmail);
    if (!emailValidation.isValid) {
      setFeedbackModal({
        visible: true,
        title: 'E-mail Inválido',
        message: emailValidation.message || 'Por favor, digite um endereço de e-mail real e válido.',
        type: 'warning',
      });
      return;
    }

    if (password.trim().length < 8) {
      // Verifica se o e-mail já está em uso antes de alertar sobre senha curta
      setIsSubmitting(true);
      try {
        const alreadyRegistered = await isEmailRegisteredInDatabase(cleanEmail);
        if (alreadyRegistered) {
          playIncorrectSound();
          showEmailAlreadyExistsModal(cleanEmail);
          return;
        }
      } catch {
        // Segue para validação local de senha caso falhe a consulta de rede
      } finally {
        setIsSubmitting(false);
      }

      setFeedbackModal({
        visible: true,
        title: 'Senha Muito Curta',
        message: 'Use pelo menos 8 caracteres para proteger sua conta.',
        type: 'warning',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await registerWithEmailPassword(
        cleanEmail,
        password,
        cleanName,
        phoneNumber.trim() ? phoneNumber.trim() : undefined
      );
      setIsSubmitting(false);

      if (res.success && res.user) {
        login(
          cleanName,
          res.user.email || cleanEmail,
          'koda-green',
          res.user.phoneNumber || (phoneNumber.trim() ? formatPhoneNumber(phoneNumber) : undefined)
        );
        router.replace('/(tabs)');
      } else {
        playIncorrectSound();
        const isEmailAlreadyExists =
          Boolean(res.alreadyRegistered) ||
          res.message.includes('já está cadastrado') ||
          res.message.includes('já possui');
        if (isEmailAlreadyExists) {
          showEmailAlreadyExistsModal(cleanEmail);
        } else {
          setFeedbackModal({
            visible: true,
            title: 'Atenção ao Criar Conta',
            message: res.message,
            type: 'error',
            confirmText: 'OK, ENTENDI',
            onConfirm: () => {
              setFeedbackModal((prev) => ({ ...prev, visible: false }));
            },
          });
        }
      }
    } catch {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Erro de Conexão',
        message: 'Não foi possível conectar ao servidor de autenticação.',
        type: 'error',
      });
    }
  };

  // 2. KODA - ENTRAR: Login com E-mail e Senha (Node 54:313)
  const handleEmailSignIn = async () => {
    const cleanEmail = email.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFeedbackModal({
        visible: true,
        title: 'Informe seu E-mail',
        message: 'Por favor, digite seu e-mail cadastrado.',
        type: 'warning',
      });
      return;
    }

    if (!password) {
      setFeedbackModal({
        visible: true,
        title: 'Informe sua Senha',
        message: 'Por favor, digite a sua senha de acesso.',
        type: 'warning',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginWithEmailPassword(cleanEmail, password);

      if (res.success && res.user) {
        const resolvedEmail = res.user.email || cleanEmail;
        login(res.user.name || cleanEmail.split('@')[0], resolvedEmail);
        await restoreCloudAndNavigate(resolvedEmail);
        setIsSubmitting(false);
      } else {
        setIsSubmitting(false);
        playIncorrectSound();
        const isWrongPassword =
          Boolean(res.wrongPassword) ||
          res.message.toLowerCase().includes('senha incorreta');

        const isNotFound =
          !isWrongPassword &&
          (Boolean(res.notFound) ||
            res.message.includes('não possui cadastro') ||
            res.message.includes('não encontrada'));

        if (isWrongPassword) {
          setFeedbackModal({
            visible: true,
            title: 'Senha Incorreta',
            message:
              res.message ||
              'Senha incorreta. Verifique a senha digitada ou toque em "Esqueci minha senha" para redefinir.',
            type: 'error',
            confirmText: 'TENTAR NOVAMENTE',
            cancelText: 'ESQUECI A SENHA',
            onConfirm: () => {
              setFeedbackModal((prev) => ({ ...prev, visible: false }));
            },
            onCancel: () => {
              setFeedbackModal((prev) => ({ ...prev, visible: false }));
              setMode('forgot_password');
            },
          });
        } else if (isNotFound) {
          setFeedbackModal({
            visible: true,
            title: 'Conta Não Encontrada',
            message:
              res.message ||
              'Este e-mail ainda não está cadastrado no Koda. Deseja criar sua conta agora?',
            type: 'warning',
            confirmText: 'CRIAR CONTA',
            cancelText: 'TENTAR NOVAMENTE',
            onConfirm: () => {
              setFeedbackModal((prev) => ({ ...prev, visible: false }));
              setMode('signup');
            },
          });
        } else {
          setFeedbackModal({
            visible: true,
            title: 'Falha no Acesso',
            message: res.message,
            type: 'error',
          });
        }
      }
    } catch {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Erro de Conexão',
        message: 'Não foi possível autenticar. Verifique sua conexão à internet.',
        type: 'error',
      });
    }
  };

  // 3. KODA - ENTRAR COM NÚMERO DE TELEFONE: Envio de SMS (Node 54:360)
  const handleSendPhoneSms = async () => {
    const cleanDigits = phoneNumber.replace(/\D/g, '');

    if (cleanDigits.length < 10) {
      setFeedbackModal({
        visible: true,
        title: 'Número Incompleto',
        message: 'Por favor, digite um telefone celular válido com DDD (ex: (11) 99999-0000).',
        type: 'warning',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await sendPhoneVerificationCode(`+55${cleanDigits}`);
      setIsSubmitting(false);

      if (res.success) {
        setSessionInfo(res.sessionInfo);
        setOtpDigits(['', '', '', '', '', '']);
        setResendCountdown(60);
        setMode('sms_verify');
      } else {
        playIncorrectSound();
        setFeedbackModal({
          visible: true,
          title: 'Aviso de Envio',
          message: res.message,
          type: 'warning',
        });
      }
    } catch {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Erro de Conexão',
        message: 'Não foi possível enviar o SMS agora. Tente novamente mais tarde.',
        type: 'error',
      });
    }
  };

  // 4. KODA - VERIFICAR CÓDIGO SMS (Node 54:393)
  const handleVerifySmsCode = async () => {
    const fullCode = otpDigits.join('');

    if (fullCode.length < 6) {
      setFeedbackModal({
        visible: true,
        title: 'Código Incompleto',
        message: 'Por favor, preencha todos os 6 dígitos do código SMS.',
        type: 'warning',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanDigits = phoneNumber.replace(/\D/g, '');
      const res = await verifyPhoneVerificationCode(`+55${cleanDigits}`, fullCode, sessionInfo);
      setIsSubmitting(false);

      if (res.success && res.user) {
        const formatted = formatPhoneNumber(phoneNumber);
        const resolvedEmail = res.user.email || `${cleanDigits}@koda.app`;
        login(
          res.user.name || 'Estudante Koda',
          resolvedEmail,
          'koda-green',
          res.user.phoneNumber || formatted
        );
        await restoreCloudAndNavigate(resolvedEmail);
      } else {
        playIncorrectSound();
        setFeedbackModal({
          visible: true,
          title: 'Código Inválido',
          message: res.message,
          type: 'error',
        });
      }
    } catch {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Erro de Validação',
        message: 'Não foi possível validar o código agora. Tente novamente.',
        type: 'error',
      });
    }
  };

  // 5. KODA - ESQUECI MINHA SENHA (Node 61:25)
  const handlePasswordReset = async () => {
    const cleanEmail = email.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFeedbackModal({
        visible: true,
        title: 'Informe seu E-mail',
        message: 'Digite seu e-mail cadastrado para enviarmos o link de recuperação de senha.',
        type: 'warning',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await sendPasswordResetEmail(cleanEmail);
      setIsSubmitting(false);

      if (res.success) {
        setFeedbackModal({
          visible: true,
          title: 'Link Enviado! ✉️',
          message: `Enviamos o link de redefinição para ${cleanEmail}.\n\nImportante: Como o e-mail é disparado pelo Firebase, verifique com atenção sua caixa de SPAM ou Lixo Eletrônico caso não encontre na caixa de entrada principal.`,
          type: 'success',
          confirmText: 'OK, ENTENDI',
          onConfirm: () => {
            setFeedbackModal((prev) => ({ ...prev, visible: false }));
            setMode('signin');
          },
        });
      } else {
        playIncorrectSound();
        setFeedbackModal({
          visible: true,
          title: 'Não foi possível enviar',
          message: res.message,
          type: 'error',
        });
      }
    } catch {
      setIsSubmitting(false);
      playIncorrectSound();
      setFeedbackModal({
        visible: true,
        title: 'Erro de Conexão',
        message: 'Não foi possível solicitar a recuperação agora. Tente mais tarde.',
        type: 'error',
      });
    }
  };

  // Handlers do Questionário Diagnóstico
  const handleAnswerStep = (stepIndex: number, answerIndex: number) => {
    if (stepIndex === 0) {
      setStep1Answer(answerIndex);
      setDiagStep(1);
    } else if (stepIndex === 1) {
      setStep2Answer(answerIndex);
      setDiagStep(2);
    } else if (stepIndex === 2) {
      setStep3Answer(answerIndex);

      const chosenCareer = step1Answer ?? 0;
      let recId = 'letramento-digital';
      let recName = 'Trilha: Letramento Digital 💻';
      let recDesc = 'Hardware, internet, segurança e funcionamento do mundo digital do zero.';

      if (chosenCareer === 1 || chosenCareer === 2) {
        recId = 'programacao-do-zero';
        recName = 'Trilha: Programação do Zero ⚡';
        recDesc = 'Aprenda a pensar como programador e crie seus primeiros códigos em JavaScript.';
      }

      setRecommendedCourse({ id: recId, name: recName, desc: recDesc });
      setDiagStep(3);
    }
  };

  const handleFinishDiagnosticAndEnter = () => {
    const pathMap: Record<number, string> = {
      0: 'letramento-digital',
      1: 'programacao-do-zero',
      2: 'programacao-do-zero',
      3: 'letramento-digital',
    };
    const chosenPath = pathMap[step1Answer ?? 0] || 'letramento-digital';
    setActiveCareerPath(chosenPath);

    const dailyMinutes = step3Answer === 0 ? 5 : step3Answer === 2 ? 20 : 15;
    setDailyGoalMinutes(dailyMinutes);

    if (recommendedCourse) {
      completeDiagnostic(recommendedCourse.id);
    } else {
      completeDiagnostic('letramento-digital');
    }

    // REGRA DE SEGURANÇA: Bloqueia bypass de sessão sem e-mail ou telefone autenticado
    const { isLoggedIn, user } = useAppStore.getState();
    const userIdentifier = user?.email || user?.phoneNumber || email.trim();
    const hasValidAuth = isLoggedIn && (userIdentifier.includes('@') || userIdentifier.replace(/\D/g, '').length >= 10);

    if (!hasValidAuth) {
      setMode('signup');
      setFeedbackModal({
        visible: true,
        title: 'Quase lá! 🎯',
        message: 'Seu plano de estudos personalizado está pronto! Crie sua conta para salvar o progresso.',
        type: 'info',
      });
      return;
    }

    router.replace('/(tabs)');
  };

  const handleShowTerms = () => {
    setFeedbackModal({
      visible: true,
      title: 'Termos e Privacidade 🛡️',
      message: 'O Koda é 100% offline-first e gratuito. Seus dados e progresso são mantidos com total segurança e respeito à sua privacidade.',
      type: 'info',
    });
  };

  // Header Comum às 5 Telas de Auth (Figma: Header verde #07865e, altura 190px, botão voltar e curva inferior)
  const renderAuthHeader = (onBack: () => void) => (
    <View style={styles.authHeaderWrapper}>
      <View style={styles.authHeaderMascotContainer}>
        <Image
          source={require('../../assets/images/figma/koda-hero-3x.png')}
          style={styles.authHeaderMascotImage}
          resizeMode="cover"
        />
      </View>

      {/* Botão Circular de Voltar (Figma: rounded 28px, 40x40, bg rgba(255,255,255,0.91)) */}
      <TouchableOpacity
        style={[styles.authHeaderBackBtn, { top: Math.max(insets.top, 18) }]}
        onPress={() => {
          onBack();
        }}
        activeOpacity={0.8}
        accessibilityLabel="Voltar"
      >
        <ArrowLeft size={22} color="#1e293b" />
      </TouchableOpacity>

      {/* Curva de Transição Exata para o fundo #FCFCF8 */}
      <Svg
        width="100%"
        height={32}
        viewBox="0 0 360 32"
        preserveAspectRatio="none"
        style={styles.authHeaderCurve}
      >
        <Path
          d="M0 0C85.7143 25.8107 246.857 31.3416 360 6.45267V32H0V0Z"
          fill="#FCFCF8"
        />
      </Svg>
    </View>
  );

  return (
    <>
      <StatusBar style={mode === 'welcome' ? 'light' : 'dark'} />

      {/* ========================================================================= */}
      {/* 0. TELA DE WELCOME / LAUNCH (Node 16:44)                                  */}
      {/* ========================================================================= */}
      {mode === 'welcome' && (
        <View style={styles.fixedWelcomeContainer}>
          <View style={[styles.welcomeTabletCard, isTablet && styles.welcomeTabletCardFloating]}>
            <FadeTransitionView triggerKey="welcome" style={styles.fixedFadeView}>
              <View style={[styles.heroSection, { height: heroHeight }]}>
                <Image
                  source={require('../../assets/images/figma/koda-hero-3x.png')}
                  style={styles.heroImage}
                  resizeMode="cover"
                  accessibilityLabel="Koda o camaleão mascote"
                />

                <View style={[styles.logoOverlay, { top: logoTopOffset }]}>
                  <KodaLogoWhite width={71} height={25} />
                </View>

                <Svg
                  width="100%"
                  height={32}
                  viewBox="0 0 360 32"
                  preserveAspectRatio="none"
                  style={styles.curveSvg}
                >
                  <Path
                    d="M0 0C85.7143 25.8107 246.857 31.3416 360 6.45267V32H0V0Z"
                    fill="#FCFCF8"
                  />
                </Svg>
              </View>

              <View
                style={[
                  styles.contentSection,
                  { paddingBottom: Math.max(insets.bottom, 16) },
                ]}
              >
                <View style={styles.titleWrapper}>
                  <Text style={styles.mainTitle}>Aprender a programar</Text>
                  <Text style={styles.mainTitle}>é um jogo</Text>
                </View>

                <View style={styles.learningPromiseBox}>
                  <Text style={styles.learningPromiseText}>
                    Lições de 5 minutos. Sem internet. Sem estresse.
                  </Text>

                  <View style={styles.offlineBadge}>
                    <FigmaShieldCheckIcon size={13} />
                    <Text style={styles.offlineBadgeText}>100% offline e gratuito</Text>
                  </View>
                </View>

                <View style={styles.accountActionsBox}>
                  <TouchableOpacity
                    style={styles.btnStartOuter}
                    onPress={() => {
                      setMode('signup');
                    }}
                    activeOpacity={0.88}
                  >
                    <View style={styles.btnStartFace}>
                      <Text style={styles.btnStartText}>COMEÇAR AGORA</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.btnGoogleOuter}
                    onPress={handleGoogleSignInPress}
                    disabled={isSubmitting}
                    activeOpacity={0.88}
                  >
                    <View style={styles.btnGoogleFace}>
                      <GoogleBrandIcon size={18} />
                      <Text style={styles.btnGoogleText}>CONTINUAR COM O GOOGLE</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.btnExistingAccount}
                    onPress={() => {
                      setMode('signin');
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.btnExistingAccountText}>Já tenho uma conta</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.legalDisclaimer}>
                  Ao continuar, você concorda com os{' '}
                  <Text style={styles.legalLink} onPress={handleShowTerms}>
                    Termos
                  </Text>{' '}
                  e a{' '}
                  <Text style={styles.legalLink} onPress={handleShowTerms}>
                    Política de Privacidade.
                  </Text>
                </Text>
              </View>
            </FadeTransitionView>
          </View>
        </View>
      )}

      {/* ========================================================================= */}
      {/* 1. KODA • CADASTRO (Node 52:43)                                          */}
      {/* ========================================================================= */}
      {mode === 'signup' && (
        <View style={styles.authScreenContainer}>
          {renderAuthHeader(() => setMode('welcome'))}

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              contentContainerStyle={[
                styles.authScrollBody,
                { paddingBottom: Math.max(insets.bottom, 24) + 180 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              {/* Convite */}
              <View style={styles.authHeadingBox}>
                <Text style={styles.authTitle}>Crie sua conta</Text>
                <Text style={styles.authSubtitle}>Seu primeiro passo no mundo do código.</Text>
              </View>

              {/* Dados da conta */}
              <View style={styles.authFormGroup}>
                {/* Nome */}
                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>Como podemos te chamar?</Text>
                  <View style={styles.authInputContainer}>
                    <TextInput
                      style={styles.authInput}
                      placeholder="Seu nome"
                      placeholderTextColor="#8a94a3"
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>

                {/* E-mail */}
                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>E-mail</Text>
                  <View style={styles.authInputContainer}>
                    <TextInput
                      style={styles.authInput}
                      placeholder="voce@exemplo.com"
                      placeholderTextColor="#8a94a3"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                {/* Celular com DDD (Para login por SMS) */}
                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>Número de celular (opcional)</Text>
                  <View style={styles.phoneInputContainer}>
                    <Text style={styles.countryCodeBadge}>+55</Text>
                    <View style={styles.phoneVerticalDivider} />
                    <TextInput
                      style={styles.phoneTextInput}
                      placeholder="(11) 99999-0000"
                      placeholderTextColor="#8a94a3"
                      value={phoneNumber}
                      onChangeText={(txt) => setPhoneNumber(formatPhoneNumber(txt))}
                      keyboardType="phone-pad"
                    />
                  </View>
                  <Text style={styles.authHelperText}>
                    Permite entrar via código SMS sem precisar de senha.
                  </Text>
                </View>

                {/* Senha */}
                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>Senha</Text>
                  <View style={styles.authInputContainer}>
                    <TextInput
                      style={styles.authInput}
                      placeholder="Crie uma senha"
                      placeholderTextColor="#8a94a3"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      {showPassword ? (
                        <EyeOff size={20} color="#8a94a3" />
                      ) : (
                        <Eye size={20} color="#8a94a3" />
                      )}
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.authHelperText}>Use pelo menos 8 caracteres.</Text>
                </View>
              </View>

              {/* Botão de Ação: CRIAR MINHA CONTA */}
              <View style={styles.authActionsBox}>
                <TouchableOpacity
                  style={styles.btn3DGreenOuter}
                  onPress={handleCreateAccount}
                  disabled={isSubmitting}
                  activeOpacity={0.88}
                >
                  <View style={styles.btn3DGreenFace}>
                    {isSubmitting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.btn3DGreenText}>CRIAR MINHA CONTA</Text>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Switcher: Já tem uma conta? Entrar */}
                <TouchableOpacity
                  style={styles.switchAuthRow}
                  onPress={() => {
                    setMode('signin');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.switchAuthPrompt}>Já tem uma conta? </Text>
                  <Text style={styles.switchAuthLink}>Entrar</Text>
                </TouchableOpacity>
              </View>

              {/* Termos e Política */}
              <Text style={styles.legalDisclaimer}>
                Ao criar sua conta, você concorda com os{' '}
                <Text style={styles.legalLink} onPress={handleShowTerms}>
                  Termos
                </Text>{' '}
                e a{' '}
                <Text style={styles.legalLink} onPress={handleShowTerms}>
                  Política de Privacidade.
                </Text>
              </Text>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      )}

      {/* ========================================================================= */}
      {/* 2. KODA • ENTRAR (Node 54:313)                                            */}
      {/* ========================================================================= */}
      {mode === 'signin' && (
        <View style={styles.authScreenContainer}>
          {renderAuthHeader(() => setMode('welcome'))}

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              contentContainerStyle={[
                styles.authScrollBody,
                { paddingBottom: Math.max(insets.bottom, 24) + 180 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              {/* Convite */}
              <View style={styles.authHeadingBox}>
                <Text style={styles.authTitle}>Que bom te ver de novo!</Text>
                <Text style={styles.authSubtitle}>Entre para continuar sua jornada no código.</Text>
              </View>

              {/* Campos de Login */}
              <View style={styles.authFormGroup}>
                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>E-mail</Text>
                  <View style={styles.authInputContainer}>
                    <TextInput
                      style={styles.authInput}
                      placeholder="voce@exemplo.com"
                      placeholderTextColor="#8a94a3"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>Senha</Text>
                  <View style={styles.authInputContainer}>
                    <TextInput
                      style={styles.authInput}
                      placeholder="Sua senha"
                      placeholderTextColor="#8a94a3"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      {showPassword ? (
                        <EyeOff size={20} color="#8a94a3" />
                      ) : (
                        <Eye size={20} color="#8a94a3" />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Esqueci minha senha */}
              <TouchableOpacity
                style={styles.forgotPasswordRightRow}
                onPress={() => {
                  setMode('forgot_password');
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotPasswordPurpleText}>Esqueci minha senha</Text>
              </TouchableOpacity>

              {/* Botão ENTRAR */}
              <TouchableOpacity
                style={styles.btn3DGreenOuter}
                onPress={handleEmailSignIn}
                disabled={isSubmitting}
                activeOpacity={0.88}
              >
                <View style={styles.btn3DGreenFace}>
                  {isSubmitting ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.btn3DGreenText}>ENTRAR</Text>
                  )}
                </View>
              </TouchableOpacity>

              {/* Separador "ou entre com" */}
              <View style={styles.authDividerRow}>
                <View style={styles.authDividerLine} />
                <Text style={styles.authDividerText}>ou entre com</Text>
                <View style={styles.authDividerLine} />
              </View>

              {/* Outras formas de entrar */}
              <View style={styles.socialButtonsGroup}>
                {/* Continuar com Google */}
                <TouchableOpacity
                  style={styles.secondarySocialButton}
                  onPress={handleGoogleSignInPress}
                  disabled={isSubmitting}
                  activeOpacity={0.85}
                >
                  <GoogleBrandIcon size={20} />
                  <Text style={styles.secondarySocialButtonText}>Continuar com Google</Text>
                </TouchableOpacity>

                {/* Entrar com celular por SMS */}
                <TouchableOpacity
                  style={styles.secondarySocialButton}
                  onPress={() => {
                    setMode('phone');
                  }}
                  activeOpacity={0.85}
                >
                  <Smartphone size={20} color="#1e293b" />
                  <Text style={styles.secondarySocialButtonText}>Entrar com celular por SMS</Text>
                </TouchableOpacity>
              </View>

              {/* Switcher: Ainda não tem uma conta? Criar conta */}
              <TouchableOpacity
                style={[styles.switchAuthRow, { marginTop: 18 }]}
                onPress={() => {
                  setMode('signup');
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.switchAuthPrompt}>Ainda não tem uma conta? </Text>
                <Text style={styles.switchAuthLink}>Criar conta</Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      )}

      {/* ========================================================================= */}
      {/* 3. KODA • ENTRAR COM NÚMERO DE TELEFONE (Node 54:360)                     */}
      {/* ========================================================================= */}
      {mode === 'phone' && (
        <View style={styles.authScreenContainer}>
          {renderAuthHeader(() => setMode('signin'))}

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              contentContainerStyle={[
                styles.authScrollBody,
                { paddingBottom: Math.max(insets.bottom, 24) + 180 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.authHeadingBox}>
                <Text style={styles.authTitle}>Entre com seu celular</Text>
                <Text style={styles.authSubtitle}>
                  Use o número vinculado à sua conta para entrar com um código por SMS.
                </Text>
              </View>

              {/* Entrada do Celular */}
              <View style={styles.authFormGroup}>
                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>Número de celular</Text>
                  <View style={styles.phoneInputContainer}>
                    <Text style={styles.countryCodeBadge}>+55</Text>
                    <View style={styles.phoneVerticalDivider} />
                    <TextInput
                      style={styles.phoneTextInput}
                      placeholder="(11) 99999-0000"
                      placeholderTextColor="#8a94a3"
                      value={phoneNumber}
                      onChangeText={(txt) => setPhoneNumber(formatPhoneNumber(txt))}
                      keyboardType="phone-pad"
                    />
                  </View>
                  <Text style={styles.authHelperText}>
                    Inclua o DDD. Exemplo de número brasileiro.
                  </Text>
                </View>
              </View>

              {/* Card "Como funciona: Sem precisar de senha" (Figma Node 54:379) */}
              <View style={styles.infoCard}>
                <MessageSquare size={22} color="#07865e" />
                <View style={styles.infoCardTextCol}>
                  <Text style={styles.infoCardTitle}>Sem precisar de senha</Text>
                  <Text style={styles.infoCardDesc}>
                    Você poderá solicitar um código de 6 dígitos para acessar sua conta.
                  </Text>
                </View>
              </View>

              {/* Botão de Ação: RECEBER CÓDIGO SMS */}
              <View style={[styles.authActionsBox, { marginTop: 24 }]}>
                <TouchableOpacity
                  style={styles.btn3DGreenOuter}
                  onPress={handleSendPhoneSms}
                  disabled={isSubmitting}
                  activeOpacity={0.88}
                >
                  <View style={styles.btn3DGreenFace}>
                    {isSubmitting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.btn3DGreenText}>RECEBER CÓDIGO SMS</Text>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Alternativa: Entrar com e-mail e senha */}
                <TouchableOpacity
                  onPress={() => {
                    setMode('signin');
                  }}
                  activeOpacity={0.7}
                  style={{ marginTop: 14 }}
                >
                  <Text style={styles.authPurpleActionLink}>Entrar com e-mail e senha</Text>
                </TouchableOpacity>
              </View>

              {/* Badge de Privacidade */}
              <View style={styles.privacyRow}>
                <ShieldCheck size={16} color="#667386" />
                <Text style={styles.privacyText}>Seus dados ficam protegidos com a gente.</Text>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      )}

      {/* ========================================================================= */}
      {/* 4. KODA • VERIFICAR CÓDIGO SMS (Node 54:393)                              */}
      {/* ========================================================================= */}
      {mode === 'sms_verify' && (
        <View style={styles.authScreenContainer}>
          {renderAuthHeader(() => setMode('phone'))}

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              contentContainerStyle={[
                styles.authScrollBody,
                { paddingBottom: Math.max(insets.bottom, 24) + 180 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.authHeadingBox}>
                <Text style={styles.authTitle}>Digite o código SMS</Text>
                <Text style={styles.authSubtitle}>
                  Para entrar, use o código de 6 dígitos que receber no seu celular.
                </Text>
              </View>

              {/* Número informado e botão Alterar número */}
              <View style={styles.phoneConfirmRow}>
                <Text style={styles.phoneConfirmNumber}>
                  +55 {phoneNumber || '(11) 99999-0000'}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setMode('phone');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.authPurpleActionLink}>Alterar número</Text>
                </TouchableOpacity>
              </View>

              {/* 6 Caixas de Dígitos do Código SMS (Figma Node 54:410) */}
              <View style={styles.authFieldBox}>
                <Text style={styles.authFieldLabel}>Código de 6 dígitos</Text>

                <View style={styles.otpGridRow}>
                  {[0, 1, 2, 3, 4, 5].map((index) => {
                    const digit = otpDigits[index] || '';
                    const isCurrent = otpDigits.findIndex((d) => d === '') === index;
                    return (
                      <View
                        key={index}
                        style={[
                          styles.otpDigitBox,
                          digit ? styles.otpDigitBoxFilled : null,
                          isCurrent ? styles.otpDigitBoxCurrent : null,
                        ]}
                      >
                        <Text style={styles.otpDigitNumber}>{digit}</Text>
                      </View>
                    );
                  })}

                  {/* Input invisível transparente para captação direta do teclado numérico */}
                  <TextInput
                    style={styles.hiddenOtpInput}
                    value={otpDigits.join('')}
                    onChangeText={(text) => {
                      const clean = text.replace(/\D/g, '').slice(0, 6);
                      const newArr = ['', '', '', '', '', ''];
                      for (let i = 0; i < clean.length; i++) {
                        newArr[i] = clean[i];
                      }
                      setOtpDigits(newArr);
                    }}
                    keyboardType="number-pad"
                    maxLength={6}
                    autoFocus
                  />
                </View>

                <Text style={styles.authHelperText}>
                  O código de verificação foi enviado por SMS para o seu número.
                </Text>
              </View>

              {/* Botão VERIFICAR E ENTRAR */}
              <View style={[styles.authActionsBox, { marginTop: 24 }]}>
                <TouchableOpacity
                  style={styles.btn3DGreenOuter}
                  onPress={handleVerifySmsCode}
                  disabled={isSubmitting}
                  activeOpacity={0.88}
                >
                  <View style={styles.btn3DGreenFace}>
                    {isSubmitting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.btn3DGreenText}>VERIFICAR E ENTRAR</Text>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Reenviar código */}
                <TouchableOpacity
                  style={{ marginTop: 14, alignItems: 'center' }}
                  onPress={() => {
                    if (resendCountdown === 0) {
                      handleSendPhoneSms();
                    }
                  }}
                  disabled={resendCountdown > 0}
                  activeOpacity={0.7}
                >
                  <Text style={styles.switchAuthPrompt}>Não recebeu o código?</Text>
                  <Text
                    style={[
                      styles.switchAuthLink,
                      resendCountdown > 0 && { color: '#8a94a3' },
                    ]}
                  >
                    {resendCountdown > 0
                      ? `Aguarde ${resendCountdown}s para reenviar`
                      : 'Solicitar novo código'}
                  </Text>
                </TouchableOpacity>

                {/* Entrar com e-mail e senha */}
                <TouchableOpacity
                  onPress={() => {
                    setMode('signin');
                  }}
                  activeOpacity={0.7}
                  style={{ marginTop: 12 }}
                >
                  <Text style={styles.authPurpleActionLink}>Entrar com e-mail e senha</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.privacyRow}>
                <ShieldCheck size={16} color="#667386" />
                <Text style={styles.privacyText}>Seus dados ficam protegidos com a gente.</Text>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      )}

      {/* ========================================================================= */}
      {/* 5. KODA • ESQUECI MINHA SENHA (Node 61:25)                                 */}
      {/* ========================================================================= */}
      {mode === 'forgot_password' && (
        <View style={styles.authScreenContainer}>
          {renderAuthHeader(() => setMode('signin'))}

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView
              contentContainerStyle={[
                styles.authScrollBody,
                { paddingBottom: Math.max(insets.bottom, 24) + 180 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.authHeadingBox}>
                <Text style={styles.authTitle}>Esqueceu sua senha?</Text>
                <Text style={styles.authSubtitle}>
                  Informe seu e-mail e enviaremos um link para você criar uma nova senha.
                </Text>
              </View>

              <View style={styles.authFormGroup}>
                <View style={styles.authFieldBox}>
                  <Text style={styles.authFieldLabel}>E-mail</Text>
                  <View style={styles.authInputContainer}>
                    <TextInput
                      style={styles.authInput}
                      placeholder="voce@exemplo.com"
                      placeholderTextColor="#8a94a3"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>
              </View>

              {/* Botão ENVIAR LINK */}
              <View style={[styles.authActionsBox, { marginTop: 20 }]}>
                <TouchableOpacity
                  style={styles.btn3DGreenOuter}
                  onPress={handlePasswordReset}
                  disabled={isSubmitting}
                  activeOpacity={0.88}
                >
                  <View style={styles.btn3DGreenFace}>
                    {isSubmitting ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.btn3DGreenText}>ENVIAR LINK</Text>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Voltar ao login */}
                <TouchableOpacity
                  onPress={() => {
                    setMode('signin');
                  }}
                  activeOpacity={0.7}
                  style={{ marginTop: 18 }}
                >
                  <Text style={styles.authPurpleActionLink}>Voltar ao login</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      )}

      {/* ========================================================================= */}
      {/* 6. QUESTIONÁRIO DIAGNÓSTICO (3 Passos Interativos)                         */}
      {/* ========================================================================= */}
      {mode === 'diagnostic' && (
        <View style={styles.diagnosticContainer}>
          <View style={[styles.diagTopNav, { paddingTop: Math.max(insets.top, 16) }]}>
            <TouchableOpacity
              style={styles.btnBack}
              onPress={() => {
                if (diagStep > 0 && diagStep < 3) {
                  setDiagStep(diagStep - 1);
                } else {
                  setMode('welcome');
                  setDiagStep(0);
                }
              }}
            >
              <ArrowLeft size={22} color="#777777" strokeWidth={2.5} />
            </TouchableOpacity>

            <View style={styles.diagProgressTrack}>
              <View
                style={[
                  styles.diagProgressFill,
                  { width: `${((diagStep + 1) / 4) * 100}%` },
                ]}
              />
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.diagScrollContent} keyboardShouldPersistTaps="handled">
            <FadeTransitionView triggerKey={diagStep}>
              {diagStep === 0 && (
                <View style={styles.stepBox}>
                  <View style={styles.speechRow}>
                    <KodaMascot size="sm" color="green" />
                    <View style={styles.speechBubble}>
                      <Text style={styles.speechBubbleText}>
                        Olá! Sou o Koda! Vamos configurar sua trilha personalizada de programação!
                      </Text>
                      <View style={styles.speechArrow} />
                    </View>
                  </View>

                  <Text style={styles.questionTitle}>
                    1. Qual área da programação você deseja dominar?
                  </Text>

                  {[
                    { title: 'Full-Stack Developer', tech: 'react', desc: 'React, Node.js e SQL' },
                    { title: 'Python Developer', tech: 'python', desc: 'Automações, Scripts e IA' },
                    { title: 'Back-End Developer', tech: 'nodejs', desc: 'APIs, Servidores e Bancos de Dados' },
                    { title: 'Front-End Developer', tech: 'html5', desc: 'Interfaces Modernas, CSS3 e React' },
                  ].map((option, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        styles.optionCard,
                        step1Answer === idx && styles.optionCardSelected,
                        { flexDirection: 'row', alignItems: 'center', gap: 12 },
                      ]}
                      onPress={() => handleAnswerStep(0, idx)}
                      activeOpacity={0.8}
                    >
                      <TechIcon name={option.tech} size={28} />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.optionCardText,
                            step1Answer === idx && styles.optionCardTextSelected,
                          ]}
                        >
                          {option.title}
                        </Text>
                        <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                          {option.desc}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {diagStep === 1 && (
                <View style={styles.stepBox}>
                  <Text style={styles.questionTitle}>
                    2. Qual o seu nível atual de experiência com programação?
                  </Text>

                  {[
                    'Começando do zero absoluto (Nunca escrevi código)',
                    'Já conheço conceitos básicos de variáveis e condições',
                    'Já crio programas e quero acelerar minha carreira profissional',
                  ].map((option, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        styles.optionCard,
                        step2Answer === idx && styles.optionCardSelected,
                      ]}
                      onPress={() => handleAnswerStep(1, idx)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.optionCardText,
                          step2Answer === idx && styles.optionCardTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {diagStep === 2 && (
                <View style={styles.stepBox}>
                  <Text style={styles.questionTitle}>
                    3. Quanto tempo por dia você pretende praticar?
                  </Text>

                  {[
                    '5 minutos por dia',
                    '15 minutos por dia',
                    '20 minutos por dia',
                  ].map((option, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        styles.optionCard,
                        step3Answer === idx && styles.optionCardSelected,
                      ]}
                      onPress={() => handleAnswerStep(2, idx)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.optionCardText,
                          step3Answer === idx && styles.optionCardTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {diagStep === 3 && recommendedCourse && (
                <View style={styles.resultBox}>
                  <KodaMascot size={85} color="green" context="success" />

                  <Text style={styles.resultHeading}>Plano de Estudo Pronto!</Text>
                  <Text style={styles.resultSub}>Recomendamos você iniciar pelo:</Text>

                  <View style={styles.recommendedCard}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <TechIcon
                        name={
                          step1Answer === 1
                            ? 'python'
                            : step1Answer === 2
                            ? 'nodejs'
                            : step1Answer === 3
                            ? 'html5'
                            : 'react'
                        }
                        size={28}
                      />
                      <Text style={[styles.recommendedTitle, { marginBottom: 0, flex: 1 }]}>
                        {recommendedCourse.name}
                      </Text>
                    </View>
                    <Text style={styles.recommendedDesc}>{recommendedCourse.desc}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.btn3DGreenOuter}
                    onPress={handleFinishDiagnosticAndEnter}
                    activeOpacity={0.88}
                  >
                    <View style={styles.btn3DGreenFace}>
                      <Text style={styles.btn3DGreenText}>CONTINUAR</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </FadeTransitionView>
          </ScrollView>
        </View>
      )}

      {/* Modal de Feedback Acessível */}
      <KodaFeedbackModal
        visible={feedbackModal.visible}
        title={feedbackModal.title}
        message={feedbackModal.message}
        type={feedbackModal.type || 'info'}
        confirmText={feedbackModal.confirmText || 'OK, ENTENDI'}
        cancelText={feedbackModal.cancelText}
        onConfirm={
          feedbackModal.onConfirm
            ? feedbackModal.onConfirm
            : () => setFeedbackModal((prev) => ({ ...prev, visible: false }))
        }
        onCancel={feedbackModal.onCancel}
        onDismiss={() => setFeedbackModal((prev) => ({ ...prev, visible: false }))}
      />
    </>
  );
}

const styles = StyleSheet.create({
  // Telas de Autenticação Gerais (Fundo #FCFCF8 idêntico ao Figma)
  authScreenContainer: {
    flex: 1,
    backgroundColor: '#FCFCF8',
  },
  authHeaderWrapper: {
    height: 190,
    backgroundColor: '#07865e',
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  authHeaderMascotContainer: {
    position: 'absolute',
    left: 0,
    top: -32,
    width: 360,
    height: 360,
  },
  authHeaderMascotImage: {
    width: '100%',
    height: '100%',
  },
  authHeaderBackBtn: {
    position: 'absolute',
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.91)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  authHeaderCurve: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  authScrollBody: {
    paddingHorizontal: 24,
    paddingTop: 22,
    alignItems: 'center',
  },
  authHeadingBox: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  authTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.7,
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 6,
  },
  authSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#667386',
    textAlign: 'center',
  },
  authFormGroup: {
    width: '100%',
    gap: 14,
  },
  authFieldBox: {
    width: '100%',
  },
  authFieldLabel: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 14,
    lineHeight: 18,
    color: '#1e293b',
    marginBottom: 6,
  },
  authInputContainer: {
    width: '100%',
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#e1e5e9',
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  authInput: {
    flex: 1,
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#1e293b',
    padding: 0,
  },
  authHelperText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#667386',
    marginTop: 6,
  },
  forgotPasswordRightRow: {
    width: '100%',
    alignItems: 'flex-end',
    marginTop: 8,
    marginBottom: 16,
  },
  forgotPasswordPurpleText: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    lineHeight: 22,
    color: '#6366f1',
  },
  authActionsBox: {
    width: '100%',
    alignItems: 'center',
    marginTop: 18,
  },
  // Botão 3D Verde Duolingo Oficial do Figma (height: 56, face: 51, cor base: #07865e, face: #10b981)
  btn3DGreenOuter: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    backgroundColor: '#07865e',
    overflow: 'hidden',
  },
  btn3DGreenFace: {
    width: '100%',
    height: 51,
    borderRadius: 28,
    backgroundColor: '#10b981',
    borderWidth: 1,
    borderColor: '#28c996',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn3DGreenText: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  switchAuthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    height: 28,
  },
  switchAuthPrompt: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#667386',
  },
  switchAuthLink: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    color: '#6366f1',
  },
  authPurpleActionLink: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    lineHeight: 22,
    color: '#6366f1',
    textAlign: 'center',
  },
  // Separador "ou entre com"
  authDividerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 16,
  },
  authDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e1e5e9',
  },
  authDividerText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#667386',
  },
  // Botões Sociais Secundários (Google e Celular)
  socialButtonsGroup: {
    width: '100%',
    gap: 12,
  },
  secondarySocialButton: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#e1e5e9',
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  secondarySocialButtonText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 15,
    color: '#1e293b',
  },
  // Celular por SMS
  phoneInputContainer: {
    width: '100%',
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#e1e5e9',
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  countryCodeBadge: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    color: '#1e293b',
  },
  phoneVerticalDivider: {
    width: 1,
    height: 22,
    backgroundColor: '#e1e5e9',
  },
  phoneTextInput: {
    flex: 1,
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#1e293b',
    padding: 0,
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#ecf8f1',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 18,
  },
  infoCardTextCol: {
    flex: 1,
    gap: 4,
  },
  infoCardTitle: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 14,
    lineHeight: 20,
    color: '#1e293b',
  },
  infoCardDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 18,
    color: '#667386',
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 28,
    width: '100%',
  },
  privacyText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 18,
    color: '#667386',
  },
  // Confirmação de SMS & OTP
  phoneConfirmRow: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  phoneConfirmNumber: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 16,
    color: '#1e293b',
  },
  otpGridRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
    position: 'relative',
    marginTop: 4,
  },
  otpDigitBox: {
    flex: 1,
    height: 56,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#e1e5e9',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpDigitBoxFilled: {
    borderColor: '#10b981',
  },
  otpDigitBoxCurrent: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  otpDigitNumber: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 24,
    color: '#1e293b',
  },
  hiddenOtpInput: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
  },
  // Welcome & Launch Screen
  fixedWelcomeContainer: {
    flex: 1,
    backgroundColor: '#07865e',
  },
  welcomeTabletCard: {
    flex: 1,
    width: '100%',
    backgroundColor: '#FCFCF8',
  },
  welcomeTabletCardFloating: {
    maxWidth: 520,
    alignSelf: 'center',
    marginVertical: 'auto',
    borderRadius: 24,
    overflow: 'hidden',
  },
  fixedFadeView: {
    flex: 1,
  },
  heroSection: {
    width: '100%',
    backgroundColor: '#07865e',
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  logoOverlay: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  curveSvg: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  contentSection: {
    flex: 1,
    backgroundColor: '#FCFCF8',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleWrapper: {
    alignItems: 'center',
    width: '100%',
    paddingTop: 10,
  },
  mainTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.7,
    color: '#1e293b',
    textAlign: 'center',
  },
  learningPromiseBox: {
    alignItems: 'center',
    width: '100%',
    gap: 8,
  },
  learningPromiseText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#667386',
    textAlign: 'center',
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  offlineBadgeText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#147653',
  },
  accountActionsBox: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  btnStartOuter: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    backgroundColor: '#07865e',
    overflow: 'hidden',
  },
  btnStartFace: {
    width: '100%',
    height: 51,
    borderRadius: 28,
    backgroundColor: '#10b981',
    borderWidth: 1,
    borderColor: '#28c996',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnStartText: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  btnGoogleOuter: {
    width: '100%',
    height: 50,
    borderRadius: 28,
    backgroundColor: '#e1e5e9',
    overflow: 'hidden',
  },
  btnGoogleFace: {
    width: '100%',
    height: 48,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#e1e5e9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnGoogleText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 15,
    color: '#1e293b',
  },
  btnExistingAccount: {
    paddingVertical: 6,
  },
  btnExistingAccountText: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    color: '#6366f1',
  },
  legalDisclaimer: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    lineHeight: 16,
    color: '#8a94a3',
    textAlign: 'center',
    marginTop: 10,
  },
  legalLink: {
    textDecorationLine: 'underline',
  },
  // Diagnostic
  diagnosticContainer: {
    flex: 1,
    backgroundColor: '#FCFCF8',
  },
  diagTopNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 14,
    marginBottom: 8,
  },
  btnBack: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diagProgressTrack: {
    flex: 1,
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  diagProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  diagScrollContent: {
    padding: 24,
  },
  stepBox: {
    gap: 16,
  },
  speechRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 8,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  speechBubbleText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    lineHeight: 20,
    color: '#1E293B',
  },
  speechArrow: {
    position: 'absolute',
    left: -8,
    top: 14,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderTopColor: 'transparent',
    borderBottomWidth: 8,
    borderBottomColor: 'transparent',
    borderRightWidth: 8,
    borderRightColor: '#E2E8F0',
  },
  questionTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 18,
    color: '#1E293B',
    marginBottom: 8,
  },
  optionCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  optionCardSelected: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  optionCardText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 15,
    color: '#1E293B',
  },
  optionCardTextSelected: {
    color: '#047857',
  },
  resultBox: {
    alignItems: 'center',
    gap: 14,
  },
  resultHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 22,
    color: '#1E293B',
    marginTop: 10,
  },
  resultSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#64748B',
  },
  recommendedCard: {
    width: '100%',
    padding: 18,
    borderRadius: 16,
    backgroundColor: '#ECFDF5',
    borderWidth: 2,
    borderColor: '#A7F3D0',
    marginVertical: 10,
  },
  recommendedTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    color: '#065F46',
  },
  recommendedDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#047857',
    marginTop: 4,
  },
});
