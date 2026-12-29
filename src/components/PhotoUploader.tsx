import {
  CameraOutlined,
  DeleteOutlined,
  LoadingOutlined,
  PushpinOutlined,
} from '@ant-design/icons';
import { App, Button } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { errorMessage } from '../lib/http';
import { uploadPhoto } from '../lib/photos';
import { Photo } from './Photo';

const MAX_PHOTOS = 8;
const MAX_SIZE = 8 * 1024 * 1024;

/** Controlado pelo Form do antd. A primeira foto é a capa. */
export function PhotoUploader({
  value = [],
  onChange,
  onUploading,
}: {
  value?: string[];
  onChange?: (images: string[]) => void;
  onUploading?: (uploading: boolean) => void;
}) {
  const { message } = App.useApp();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  const change = (images: string[]) => {
    latest.current = images;
    onChange?.(images);
  };

  const add = async (files: File[]) => {
    const room = MAX_PHOTOS - latest.current.length;
    if (files.length > room) {
      void message.warning(`Cada veículo tem até ${MAX_PHOTOS} fotos.`);
    }
    const accepted = files.slice(0, room).filter((file) => {
      if (file.size <= MAX_SIZE) return true;
      void message.error(`${file.name} passa de 8 MB.`);
      return false;
    });
    if (!accepted.length) return;
    setPending(accepted.length);
    onUploading?.(true);
    // Uma por vez, para manter a ordem em que foram escolhidas.
    for (const file of accepted) {
      try {
        change([...latest.current, await uploadPhoto(file)]);
      } catch (error) {
        void message.error(`${file.name}: ${errorMessage(error)}`);
      }
      setPending((count) => count - 1);
    }
    onUploading?.(false);
  };

  return (
    <div className="uploader">
      {value.map((image, index) => (
        <figure key={image}>
          <Photo image={image} alt={`Foto ${index + 1}`} />
          {index === 0 && <figcaption>Capa</figcaption>}
          <div className="uploader__actions">
            {index > 0 && (
              <Button
                size="small"
                icon={<PushpinOutlined />}
                onClick={() =>
                  change([image, ...value.filter((other) => other !== image)])
                }
              >
                Usar como capa
              </Button>
            )}
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              aria-label={`Remover foto ${index + 1}`}
              onClick={() => change(value.filter((other) => other !== image))}
            />
          </div>
        </figure>
      ))}
      {value.length < MAX_PHOTOS && (
        <button
          type="button"
          className="uploader__add"
          disabled={pending > 0}
          onClick={() => input.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            if (!pending) void add([...event.dataTransfer.files]);
          }}
        >
          {pending ? <LoadingOutlined /> : <CameraOutlined />}
          <span>{pending ? 'Enviando…' : 'Adicionar fotos'}</span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="uploader__input"
        onChange={(event) => {
          void add([...(event.target.files ?? [])]);
          event.target.value = '';
        }}
      />
    </div>
  );
}
