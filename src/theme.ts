import type { ThemeConfig } from 'antd';

/** As mesmas cores das variáveis em styles.css. */
export const theme: ThemeConfig = {
  token: {
    colorPrimary: '#0a7a3c',
    colorInfo: '#1d3f94',
    colorInfoBg: '#e8ecf7',
    colorInfoBorder: '#c3cdea',
    colorLink: '#0a7a3c',
    colorError: '#c4321f',
    colorText: '#14191b',
    colorTextSecondary: '#566066',
    colorBorder: '#cfd5d1',
    colorBorderSecondary: '#e2e6e3',
    colorBgLayout: '#f3f5f3',
    fontFamily: "'Archivo Variable', system-ui, sans-serif",
    fontSize: 15,
    borderRadius: 8,
    controlHeight: 42,
  },
  components: {
    Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none' },
    Form: { labelColor: '#14191b', verticalLabelPadding: '0 0 6px' },
    Table: { headerBg: 'transparent', headerColor: '#566066' },
  },
};
