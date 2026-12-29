import { Button, Result } from 'antd';
import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <Result
      status="404"
      title="Página não encontrada"
      extra={
        <Link to="/painel">
          <Button type="primary">Ir para o painel</Button>
        </Link>
      }
    />
  );
}
