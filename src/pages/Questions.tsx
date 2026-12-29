import { useQuery } from '@tanstack/react-query';
import { Button } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from '../auth/session';
import { Empty, Loaded, PageHeader } from '../components/Page';
import { QuestionCard } from '../components/QuestionCard';
import { queries } from '../lib/queries';

export function Questions() {
  const { admin } = useSession();
  const integration = useQuery(queries.integration());
  return (
    <>
      <PageHeader
        title="Perguntas"
        description="O que os compradores perguntaram nos seus anúncios."
      />
      <Loaded query={integration}>
        {({ connected }) =>
          connected ? (
            <Inbox />
          ) : (
            <Empty
              title="Nenhuma conta conectada"
              action={
                admin.isMaster && (
                  <Link to="/integracao">
                    <Button type="primary">Conectar conta</Button>
                  </Link>
                )
              }
            >
              As perguntas aparecem aqui depois que a conta do Mercado Livre for
              conectada.
            </Empty>
          )
        }
      </Loaded>
    </>
  );
}

function Inbox() {
  const [onlyPending, setOnlyPending] = useState(true);
  const questions = useQuery(queries.questions());
  return (
    <Loaded query={questions}>
      {(all) => {
        const pending = all.filter((question) => !question.answered);
        const visible = onlyPending ? pending : all;
        return (
          <>
            <div className="tabs" role="group" aria-label="Filtro">
              <button
                type="button"
                aria-pressed={onlyPending}
                onClick={() => setOnlyPending(true)}
              >
                Sem resposta <span>{pending.length}</span>
              </button>
              <button
                type="button"
                aria-pressed={!onlyPending}
                onClick={() => setOnlyPending(false)}
              >
                Todas <span>{all.length}</span>
              </button>
            </div>
            {visible.length ? (
              <div className="inbox">
                {visible.map((question) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    showVehicle
                  />
                ))}
              </div>
            ) : (
              <Empty
                title={
                  onlyPending ? 'Tudo respondido' : 'Nenhuma pergunta ainda'
                }
              >
                Perguntas novas aparecem aqui.
              </Empty>
            )}
          </>
        );
      }}
    </Loaded>
  );
}
