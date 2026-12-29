import { Button, Result, Skeleton } from 'antd';
import type { ReactNode } from 'react';
import { errorMessage } from '../lib/http';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}

interface QueryLike<T> {
  data: T | undefined;
  error: Error | null;
  refetch: () => unknown;
}

/** Carregando, erro com nova tentativa, ou o conteúdo. */
export function Loaded<T>({
  query,
  children,
}: {
  query: QueryLike<T>;
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return children(query.data);
  if (query.error) {
    return (
      <Result
        status="warning"
        title="Não foi possível carregar"
        subTitle={errorMessage(query.error)}
        extra={<Button onClick={() => query.refetch()}>Tentar de novo</Button>}
      />
    );
  }
  return <Skeleton active paragraph={{ rows: 8 }} />;
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
