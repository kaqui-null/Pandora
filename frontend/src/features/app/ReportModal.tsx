import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Btn, ModalSheet, Field, c } from '@/ui/kit';
import { withAlpha } from '@/features/home/theme';
import { useApp } from './store';
import type { ReportTarget } from './types';

const MOTIVOS = ['Spoiler sem aviso', 'Ofensivo ou assédio', 'Spam ou propaganda', 'Conteúdo impróprio', 'Outro motivo'];

export interface ReportTargetRef {
  alvo: ReportTarget;
  alvoId: string;
  obraId: string;
}

/** Modal de denúncia de resenha ou comentário inapropriado (RN12). */
export function ReportModal({ target, onClose }: { target: ReportTargetRef | null; onClose: () => void }) {
  const { denunciar } = useApp();
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [detalhe, setDetalhe] = useState('');

  const fechar = () => {
    setDetalhe('');
    setMotivo(MOTIVOS[0]);
    onClose();
  };

  const enviar = () => {
    if (!target) return;
    denunciar({ ...target, motivo, detalhe: detalhe.trim() });
    fechar();
  };

  return (
    <ModalSheet
      visible={!!target}
      onClose={fechar}
      title={target?.alvo === 'review' ? 'Denunciar resenha' : 'Denunciar comentário'}
      subtitle="A moderação vai analisar o conteúdo e pode ocultá-lo ou removê-lo."
      footer={
        <>
          <Btn variant="ghost" label="Cancelar" onPress={fechar} />
          <Btn variant="danger" label="Enviar denúncia" onPress={enviar} />
        </>
      }>
      <View style={{ gap: 8 }}>
        {MOTIVOS.map((m) => {
          const on = m === motivo;
          return (
            <Pressable
              key={m}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setMotivo(m)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: on ? withAlpha(c.primary, 0.6) : c.border,
                backgroundColor: on ? withAlpha(c.primary, 0.08) : 'transparent',
              }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: on ? c.primary : c.mutedForeground, alignItems: 'center', justifyContent: 'center' }}>
                {on ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.primary }} /> : null}
              </View>
              <Text style={{ color: c.foreground, fontSize: 14 }}>{m}</Text>
            </Pressable>
          );
        })}
      </View>
      <Field label="Detalhes (opcional)" value={detalhe} onChangeText={setDetalhe} placeholder="Explique o que há de errado neste conteúdo." multiline />
    </ModalSheet>
  );
}
