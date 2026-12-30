'use client'

import { App, ConfigProvider } from 'antd'
import esES from 'antd/locale/es_ES'
import dayjs from 'dayjs'
import 'dayjs/locale/es'

dayjs.locale('es')

// Mismos colores que tailwind.config.js
const theme = {
  token: {
    colorPrimary: '#2a2a2a',
    colorText: '#2a2a2a',
    colorTextBase: '#2a2a2a',
    colorTextPlaceholder: '#6b6b6b',
    colorBorder: '#c4c4c3',
    colorError: '#9c2b20',
    colorBgMask: 'rgba(20, 20, 20, 0.55)',
    fontFamily: 'var(--fuente), system-ui, sans-serif',
    fontSize: 16,
    controlHeight: 44,
    borderRadius: 8,
  },
  components: {
    Button: { fontWeight: 500, primaryShadow: 'none', dangerShadow: 'none', defaultShadow: 'none' },
    Modal: { borderRadiusLG: 14, titleFontSize: 22 },
    Segmented: { trackBg: '#e2e2e1', itemColor: '#2a2a2a', itemSelectedBg: '#2a2a2a', itemSelectedColor: '#ffffff' },
  },
}

export default function Tema({ children }) {
  return (
    <ConfigProvider theme={theme} locale={esES}>
      <App component={false} message={{ maxCount: 2 }}>{children}</App>
    </ConfigProvider>
  )
}
