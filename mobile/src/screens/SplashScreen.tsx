import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, SPACING } from '../theme';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const navigation = useNavigation<any>();
  const loadingWidth = useRef(new Animated.Value(0)).current;
  const fadeLogo = useRef(new Animated.Value(0)).current;
  const { t } = useLanguage();
  const { user, isLoading } = useUser();

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeLogo, {
        toValue: 1,
        duration: 600,
        useNativeDriver: false,
      }),
      Animated.timing(loadingWidth, {
        toValue: width * 0.5,
        duration: 1500,
        useNativeDriver: false,
      }),
    ]).start(() => {
      if (!isLoading && user.token && user.name) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Welcome' }],
        });
      }
    });
  }, [isLoading, user.token, user.name]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <Animated.View style={[styles.logoContainer, { opacity: fadeLogo }]}>
        <Text style={styles.logo}>{t('Vishwas')}</Text>
        <Text style={styles.subtitle}>{t('Empowering Artisans with AI')}</Text>
      </Animated.View>

      <View style={styles.loaderContainer}>
        <Animated.View
          style={[
            styles.loadingBar,
            { width: loadingWidth },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    fontSize: FONTS.hero,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: FONTS.md,
    color: 'rgba(255,255,255,0.75)',
    marginTop: SPACING.sm,
    fontWeight: '400',
  },
  loaderContainer: {
    position: 'absolute',
    bottom: 60,
    width: width * 0.5,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingBar: {
    height: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
});
