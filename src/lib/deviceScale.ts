export interface DeviceScaleInfo {
  /** Escala proporcional física real para animar transições Pro Max ↔ Pro / Plus ↔ Base / mini */
  scale: number;
  /** Polegadas ou tamanho principal extraído (ex: '6,9"', '6,3"', '5,4"') */
  sizeBadge: string | null;
  /** Rótulo curto de ergonomia exibido ao alternar variantes na família */
  ergonomicsLabel: string | null;
  /** Altura aproximada em mm para feedback físico sutil no palco Apple */
  heightMm: number | null;
}

export function getDevicePhysicalScale(title: string, specLine?: string): DeviceScaleInfo {
  const low = `${title} ${specLine ?? ''}`.toLowerCase();

  if (low.includes('duo')) {
    return {
      scale: 1.02,
      sizeBadge: '7,6" / 5,4"',
      ergonomicsLabel: 'Dobrável · Tela dupla',
      heightMm: 159,
    };
  }

  if (low.includes('iphone')) {
    if (low.includes('6,9')) {
      return {
        scale: 1.0,
        sizeBadge: '6,9"',
        ergonomicsLabel: 'Tela máxima · Pro Max',
        heightMm: 163,
      };
    }
    if (low.includes('6,7')) {
      return {
        scale: 0.985,
        sizeBadge: '6,7"',
        ergonomicsLabel: low.includes('pro max') ? 'Tela máxima · Pro Max' : 'Tela ampla · Plus',
        heightMm: 160,
      };
    }
    if (low.includes('6,5')) {
      return {
        scale: 0.955,
        sizeBadge: '6,5"',
        ergonomicsLabel: low.includes('air') ? 'Ultrafino · 5,64 mm' : 'Tela ampla',
        heightMm: 156,
      };
    }
    if (low.includes('6,3')) {
      return {
        scale: 0.885,
        sizeBadge: '6,3"',
        ergonomicsLabel: low.includes('pro') ? 'Compacto Pro · 1 mão' : 'Equilíbrio ideal',
        heightMm: 149,
      };
    }
    if (low.includes('6,1')) {
      return {
        scale: 0.87,
        sizeBadge: '6,1"',
        ergonomicsLabel: low.includes('pro') ? 'Compacto Pro · 1 mão' : 'Formato clássico',
        heightMm: 147,
      };
    }
    if (low.includes('5,8')) {
      return {
        scale: 0.83,
        sizeBadge: '5,8"',
        ergonomicsLabel: 'Compacto Pro',
        heightMm: 144,
      };
    }
    if (low.includes('5,4') || low.includes('mini')) {
      return {
        scale: 0.77,
        sizeBadge: '5,4"',
        ergonomicsLabel: 'Supercompacto · mini',
        heightMm: 131,
      };
    }
  }

  if (low.includes('macbook pro')) {
    return { scale: 1.0, sizeBadge: '14" e 16"', ergonomicsLabel: 'Liquid Retina XDR', heightMm: null };
  }
  if (low.includes('macbook air')) {
    return { scale: 0.93, sizeBadge: '13" e 15"', ergonomicsLabel: 'Ultrafino e leve', heightMm: null };
  }
  if (low.includes('watch ultra')) {
    return { scale: 1.0, sizeBadge: '49 mm', ergonomicsLabel: 'Titânio · Aventura', heightMm: null };
  }
  if (low.includes('watch')) {
    return { scale: 0.9, sizeBadge: '42 / 46 mm', ergonomicsLabel: 'Caixa fina', heightMm: null };
  }

  return { scale: 1.0, sizeBadge: null, ergonomicsLabel: null, heightMm: null };
}
