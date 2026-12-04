// Efeitos 3D do BibliaDaily, feitos só com o Animated do React Native (rodam no Expo Go).
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Animated, PanResponder, Pressable, View, StyleSheet, AccessibilityInfo, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Accelerometer } from 'expo-sensors';

const GradienteAnimado = Animated.createAnimatedComponent(LinearGradient);
const MAX = 14; // inclinação máxima em graus
const limitar = (v) => Math.max(-MAX, Math.min(MAX, v));
const graus = (valor, faixa = 180) => valor.interpolate({ inputRange: [-faixa, faixa], outputRange: [`-${faixa}deg`, `${faixa}deg`] });

/**
 * Card que "flutua": inclina com o movimento do celular e com o arrastar do dedo,
 * tem reflexo de luz e sombra que acompanham a inclinação, e gira em 3D ao trocar.
 * O conteúdo (children) é capturado como imagem sem os efeitos, porque eles ficam no invólucro.
 */
export const CardInclinavel = forwardRef(function CardInclinavel({ children, largura, altura, ativo = true, onDeslizar }, ref) {
  const rx = useRef(new Animated.Value(0)).current; // inclinação para frente/trás
  const tx = useRef(new Animated.Value(0)).current; // posição do arraste (px)
  const entrada = useRef(new Animated.Value(1)).current; // card novo surgindo (0 → 1)
  const props = useRef({});
  props.current = { onDeslizar, largura, ativo };
  const ry = useRef(new Animated.Value(0)).current; // inclinação para os lados
  const giro = useRef(new Animated.Value(0)).current; // giro de troca (graus)
  const flutuar = useRef(new Animated.Value(0)).current;
  const tocando = useRef(false);

  // giro 3D: some de lado, troca o conteúdo e volta pelo outro lado
  useImperativeHandle(ref, () => ({
    girar(trocar) {
      Animated.timing(giro, { toValue: 90, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
        trocar?.();
        giro.setValue(-90);
        Animated.spring(giro, { toValue: 0, friction: 6, tension: 60, useNativeDriver: true }).start();
      });
    },
  }));

  // flutuação suave e contínua
  useEffect(() => {
    if (!ativo) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(flutuar, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(flutuar, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [ativo]);

  // sensor de movimento: mexer o celular inclina o card
  useEffect(() => {
    if (!ativo) return;
    let sub = null;
    let cancelado = false;
    (async () => {
      try {
        if (await AccessibilityInfo.isReduceMotionEnabled()) return;
        if (!(await Accelerometer.isAvailableAsync()) || cancelado) return;
        Accelerometer.setUpdateInterval(33);
        let base = null;
        let sx = 0, sy = 0;
        sub = Accelerometer.addListener(({ x, y }) => {
          if (tocando.current) return;
          if (!base) base = { x, y };
          // a "posição de descanso" acompanha devagar o jeito que a pessoa segura o celular
          base.x = base.x * 0.97 + x * 0.03;
          base.y = base.y * 0.97 + y * 0.03;
          sx = sx * 0.75 + (x - base.x) * 0.25;
          sy = sy * 0.75 + (y - base.y) * 0.25;
          ry.setValue(limitar(sx * 60));
          rx.setValue(limitar(-sy * 60));
        });
      } catch {}
    })();
    return () => { cancelado = true; sub?.remove(); rx.setValue(0); ry.setValue(0); };
  }, [ativo]);

  // Arrastar para os lados: o card acompanha o dedo e inclina.
  // Se passar de ~28% da largura (ou for um gesto rápido), ele voa para fora e entra o próximo versículo.
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { tocando.current = true; },
    onPanResponderMove: (_, g) => {
      const L = props.current.largura;
      tx.setValue(g.dx);
      ry.setValue(limitar((g.dx / L) * 40));
      rx.setValue(limitar((-g.dy / L) * 20));
    },
    onPanResponderRelease: (_, g) => {
      const L = props.current.largura;
      if (Math.abs(g.dx) > L * 0.28 || (Math.abs(g.vx) > 0.9 && Math.abs(g.dx) > 30)) jogarFora(g.dx > 0 ? 1 : -1, g.vx);
      else soltar();
    },
    onPanResponderTerminate: () => soltar(),
  })).current;

  function soltar() {
    tocando.current = false;
    Animated.parallel([
      Animated.spring(tx, { toValue: 0, friction: 5, useNativeDriver: true }),
      Animated.spring(rx, { toValue: 0, friction: 4, useNativeDriver: true }),
      Animated.spring(ry, { toValue: 0, friction: 4, useNativeDriver: true }),
    ]).start();
  }

  function jogarFora(direcao, velocidade) {
    const L = props.current.largura;
    Animated.timing(tx, {
      toValue: direcao * L * 1.6,
      duration: Math.max(140, 260 - Math.abs(velocidade) * 60),
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      props.current.onDeslizar?.(direcao);
      // o próximo card surge "de trás", pequeno e transparente, e cresce até o lugar
      tx.setValue(0); rx.setValue(0); ry.setValue(0);
      entrada.setValue(0);
      tocando.current = false;
      Animated.spring(entrada, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }).start();
    });
  }

  const rotY = Animated.add(ry, giro);
  const sobe = flutuar.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });

  return (
    <Animated.View {...pan.panHandlers} style={{ width: largura, height: altura, transform: [{ translateY: sobe }] }}>
      {/* sombra que se desloca para o lado oposto da inclinação */}
      <Animated.View
        pointerEvents="none"
        style={[styles.sombra, {
          width: largura * 0.86, height: altura * 0.94, left: largura * 0.07, top: altura * 0.05,
          opacity: Animated.multiply(entrada, tx.interpolate({ inputRange: [-largura, 0, largura], outputRange: [0.2, 1, 0.2], extrapolate: 'clamp' })),
          transform: [
            { translateX: Animated.add(tx, ry.interpolate({ inputRange: [-MAX, MAX], outputRange: [14, -14] })) },
            { translateY: Animated.add(rx.interpolate({ inputRange: [-MAX, MAX], outputRange: [6, 26] }), flutuar.interpolate({ inputRange: [0, 1], outputRange: [0, 6] })) },
          ],
        }]}
      />
      <Animated.View style={{
        width: largura, height: altura,
        opacity: entrada,
        transform: [
          { translateX: tx },
          { scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
          { perspective: 1000 },
          { rotateZ: tx.interpolate({ inputRange: [-largura, 0, largura], outputRange: ['-12deg', '0deg', '12deg'] }) },
          { rotateX: graus(rx) },
          { rotateY: graus(rotY) },
        ],
      }}>
        {children}
        {/* reflexo de luz que corre pelo card conforme ele inclina */}
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 18, overflow: 'hidden' }]}>
          <GradienteAnimado
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.38)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={{
              position: 'absolute', top: -altura * 0.25, width: largura * 0.7, height: altura * 1.5,
              transform: [
                { translateX: ry.interpolate({ inputRange: [-MAX, MAX], outputRange: [-largura * 0.8, largura * 1.1] }) },
                { rotate: '18deg' },
              ],
              opacity: ry.interpolate({ inputRange: [-MAX, -3, 0, 3, MAX], outputRange: [0.9, 0.5, 0.15, 0.5, 0.9] }),
            }}
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
});

/**
 * Botão com profundidade: ao tocar ele "afunda" e inclina, ao soltar volta com mola.
 * style = visual (fica no conteúdo animado); externo = layout (largura, flex, margens).
 */
export function Pressionavel3D({ children, style, externo, onPress, onLongPress, intensidade = 1, disabled }) {
  const v = useRef(new Animated.Value(0)).current;
  const entrar = () => Animated.spring(v, { toValue: 1, speed: 50, bounciness: 0, useNativeDriver: true }).start();
  const sair = () => Animated.spring(v, { toValue: 0, speed: 14, bounciness: 12, useNativeDriver: true }).start();
  return (
    <Pressable onPressIn={entrar} onPressOut={sair} onPress={onPress} onLongPress={onLongPress} disabled={disabled} style={externo}>
      <Animated.View style={[style, {
        transform: [
          { perspective: 600 },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 - 0.06 * intensidade] }) },
          { rotateX: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${10 * intensidade}deg`] }) },
        ],
      }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

// Pulsar suave (para a chama da sequência, selos etc.)
export function Pulsar({ children, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return <Animated.View style={[style, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }] }]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  sombra: {
    position: 'absolute',
    borderRadius: 24,
    backgroundColor: 'rgba(60,30,10,0.18)',
    boxShadow: '0px 18px 36px rgba(60,30,10,0.35)',
  },
});
