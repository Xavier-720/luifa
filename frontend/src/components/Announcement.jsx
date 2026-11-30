import { useCatalog } from '../context/CatalogContext';
import Icon from './Icons';

/** Barra fina de anuncios (envíos, pagos, cambios). Se edita en Contenido > Anuncios. */
export default function Announcement() {
  const { content } = useCatalog();
  const announcement = content.announcement;

  if (!announcement?.enabled || !announcement.items?.length) return null;

  return (
    <div className="anuncio" role="note">
      <div className="wrap">
        {announcement.items.map((item, index) => (
          <span key={index}>
            <Icon name={item.icon} />
            {item.before}
            {item.strong ? <b>{item.strong}</b> : null}
            {item.after}
          </span>
        ))}
      </div>
    </div>
  );
}
