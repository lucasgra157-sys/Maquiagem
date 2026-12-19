import { useMemo, useState } from 'react';
import { Check, Copy, Download, ShieldCheck } from 'lucide-react';
import type { MakeoverConfig, StudioSettings } from '../engine/library';
import type { TimelineStep } from '../engine/faceEngine';
import {
  copyTextSafe,
  generateYoutubeKidsSeo,
  SeoChapterMode,
  SeoLanguage,
} from '../engine/youtubeSeo';

interface YoutubeSeoPanelProps {
  cfg: MakeoverConfig;
  cfgB: MakeoverConfig;
  settings: StudioSettings;
  steps: TimelineStep[];
  importedAudioName: string;
  onSeek: (t: number) => void;
  onToast: (msg: string) => void;
}

export function YoutubeSeoPanel({
  cfg,
  cfgB,
  settings,
  steps,
  importedAudioName,
  onSeek,
  onToast,
}: YoutubeSeoPanelProps) {
  const [language, setLanguage] = useState<SeoLanguage>('pt');
  const [chapterMode, setChapterMode] = useState<SeoChapterMode>('cenas');
  const [selectedTitleIdx, setSelectedTitleIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const pack = useMemo(
    () =>
      generateYoutubeKidsSeo({
        cfg,
        cfgB,
        settings,
        steps,
        language,
        chapterMode,
        importedAudioName,
      }),
    [cfg, cfgB, settings, steps, language, chapterMode, importedAudioName]
  );

  const activeTitle = pack.titles[selectedTitleIdx] || pack.recommendedTitle;

  const customFullPack = useMemo(() => {
    if (activeTitle === pack.recommendedTitle) return pack.fullPackText;
    return pack.fullPackText.replace(pack.recommendedTitle, activeTitle);
  }, [activeTitle, pack.fullPackText, pack.recommendedTitle]);

  const handleCopy = async (key: string, text: string, label: string) => {
    const ok = await copyTextSafe(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1800);
      onToast(`📋 ${label} copiado!`);
    } else {
      onToast('⚠️ Não foi possível copiar automaticamente.');
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([customFullPack], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = pack.fileName.replace(/\.mp4$/i, '-seo-youtube-kids.txt');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onToast('📄 Arquivo SEO (.txt) baixado!');
  };

  const CopyBtn = ({
    id,
    text,
    label,
    compact = false,
  }: {
    id: string;
    text: string;
    label: string;
    compact?: boolean;
  }) => {
    const done = copiedKey === id;
    return (
      <button
        type="button"
        className={`seo-copy-btn ${done ? 'done' : ''} ${compact ? 'compact' : ''}`}
        onClick={() => handleCopy(id, text, label)}
      >
        {done ? <Check size={14} /> : <Copy size={14} />}
        <span>{done ? 'Copiado' : compact ? 'Copiar' : `Copiar ${label}`}</span>
      </button>
    );
  };

  return (
    <div className="pane seo-pane">
      <div className="hint">
        SEO pronto e 100% automático para <b>YouTube Kids</b>: atualiza em tempo real conforme você muda boneca, maquiagem, penteado, roupa, cenário, modo ou duração.
      </div>

      <div className="seo-summary">
        <div className="seo-summary-meta">
          <b>{pack.modeName}</b>
          <span>{pack.videoFormatLabel}</span>
        </div>
        <div className="seo-summary-actions">
          <button
            type="button"
            className="btn"
            onClick={() => handleCopy('full', customFullPack, 'Pacote SEO')}
          >
            {copiedKey === 'full' ? <Check size={15} /> : <Copy size={15} />}
            <span>{copiedKey === 'full' ? 'Copiado!' : 'Copiar Tudo'}</span>
          </button>
          <button type="button" className="btn soft" onClick={handleDownloadTxt}>
            <Download size={15} />
            <span>Baixar .TXT</span>
          </button>
        </div>
      </div>

      <div className="seo-controls">
        <div>
          <div className="sub-label">Idioma</div>
          <div className="chips">
            <button
              type="button"
              className={`chip ${language === 'pt' ? 'sel' : ''}`}
              onClick={() => setLanguage('pt')}
            >
              🇧🇷 Português
            </button>
            <button
              type="button"
              className={`chip ${language === 'bilingue' ? 'sel' : ''}`}
              onClick={() => setLanguage('bilingue')}
            >
              🌍 Bilíngue (PT + EN)
            </button>
          </div>
        </div>
        <div>
          <div className="sub-label">Capítulos da cena</div>
          <div className="chips">
            <button
              type="button"
              className={`chip ${chapterMode === 'cenas' ? 'sel' : ''}`}
              onClick={() => setChapterMode('cenas')}
            >
              Por cena (9)
            </button>
            <button
              type="button"
              className={`chip ${chapterMode === 'etapas' ? 'sel' : ''}`}
              onClick={() => setChapterMode('etapas')}
            >
              Todas as etapas ({steps.length})
            </button>
          </div>
        </div>
      </div>

      <div className="seo-card">
        <div className="seo-card-head">
          <span className="sub-label">Títulos prontos (escolha 1)</span>
          <CopyBtn id="title" text={activeTitle} label="título" compact />
        </div>
        <div className="seo-titles">
          {pack.titles.map((title, idx) => (
            <button
              key={`${idx}-${title.slice(0, 12)}`}
              type="button"
              className={`seo-title-opt ${selectedTitleIdx === idx ? 'sel' : ''}`}
              onClick={() => setSelectedTitleIdx(idx)}
            >
              <span className="seo-title-text">{title}</span>
              <span className="seo-count">{title.length}/100</span>
            </button>
          ))}
        </div>
      </div>

      <div className="seo-card">
        <div className="seo-card-head">
          <span className="sub-label">Capítulos sincronizados (clique para testar)</span>
          <CopyBtn id="chapters" text={pack.chaptersText} label="capítulos" compact />
        </div>
        <div className="seo-chapters">
          {pack.chapters.map((ch) => (
            <button
              key={`${ch.time}-${ch.label}`}
              type="button"
              className="seo-chapter-chip"
              onClick={() => onSeek(ch.seconds)}
              title={`Ir para ${ch.time} na prévia`}
            >
              <span className="seo-chapter-time">{ch.time}</span>
              <span>{ch.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="seo-card">
        <div className="seo-card-head">
          <span className="sub-label">Descrição completa + capítulos</span>
          <CopyBtn id="desc" text={pack.description} label="descrição" compact />
        </div>
        <textarea
          className="seo-textarea"
          readOnly
          rows={9}
          value={pack.description}
          aria-label="Descrição SEO gerada"
        />
      </div>

      <div className="seo-card">
        <div className="seo-card-head">
          <span className="sub-label">
            Tags ({pack.tagsText.length}/500 caracteres · {pack.tags.length} tags)
          </span>
          <CopyBtn id="tags" text={pack.tagsText} label="tags" compact />
        </div>
        <div className="seo-tags-preview">{pack.tagsText}</div>
        <div className="seo-card-head" style={{ marginTop: 8 }}>
          <span className="sub-label">Hashtags</span>
          <CopyBtn id="hashtags" text={pack.hashtagsText} label="hashtags" compact />
        </div>
        <div className="seo-hashtags">{pack.hashtagsText}</div>
      </div>

      <div className="seo-card">
        <div className="seo-card-head">
          <span className="sub-label">Capa (Thumbnail) & Nome do arquivo</span>
          <CopyBtn id="filename" text={pack.fileName} label="nome" compact />
        </div>
        <div className="chips">
          {pack.thumbnailIdeas.map((idea) => (
            <button
              key={idea}
              type="button"
              className="chip"
              onClick={() => handleCopy(`thumb-${idea}`, idea, 'texto da capa')}
            >
              {idea}
            </button>
          ))}
        </div>
        <div className="seo-filename">{pack.fileName}</div>
      </div>

      <div className="seo-card">
        <div className="seo-card-head">
          <span className="sub-label flex items-center gap-1.5">
            <ShieldCheck size={15} />
            Checklist YouTube Kids (COPPA)
          </span>
        </div>
        <ul className="seo-checklist">
          {pack.checklist.map((item) => (
            <li key={item.id} className={item.ok ? 'ok' : 'warn'}>
              <span className="seo-check-icon">{item.ok ? '✅' : '⚠️'}</span>
              <div>
                <div className="seo-check-title">{item.label}</div>
                <div className="seo-check-detail">{item.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
