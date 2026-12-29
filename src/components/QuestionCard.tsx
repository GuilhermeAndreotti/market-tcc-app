import { Button, Form, Input } from 'antd';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { timeAgo, vehicleName } from '../lib/format';
import { useAction } from '../lib/queries';
import type { Question } from '../lib/types';
import { Photo } from './Photo';

export function QuestionCard({
  question,
  showVehicle = false,
}: {
  question: Question;
  showVehicle?: boolean;
}) {
  const { vehicle } = question;
  const answer = useAction(
    ({ text }: { text: string }) => api.questions.answer(question.id, text),
    { success: 'Resposta enviada.' },
  );
  return (
    <article className="question">
      {showVehicle && (
        <Link className="question__vehicle" to={`/veiculos/${vehicle.id}`}>
          <Photo image={vehicle.images[0]} />
          <span>
            <strong>{vehicleName(vehicle)}</strong>
            {vehicle.year}
          </span>
        </Link>
      )}
      <div className="question__body">
        <p className="question__text">{question.text}</p>
        <time dateTime={question.askedAt}>{timeAgo(question.askedAt)}</time>
        {question.answer ? (
          <p className="question__answer">{question.answer.text}</p>
        ) : (
          <Form onFinish={answer.mutate} className="question__form">
            <Form.Item
              name="text"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Escreva a resposta.',
                },
              ]}
            >
              <Input.TextArea
                autoSize={{ minRows: 1, maxRows: 6 }}
                maxLength={2000}
                placeholder="Escreva a resposta"
                aria-label={`Resposta para: ${question.text}`}
              />
            </Form.Item>
            <Button htmlType="submit" type="primary" loading={answer.isPending}>
              Responder
            </Button>
          </Form>
        )}
      </div>
    </article>
  );
}
