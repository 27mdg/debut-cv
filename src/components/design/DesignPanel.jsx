import { memo } from 'react'
import texts from '../../locales/index.js'
import { designChoices, fonts } from '../../data/design.js'
import { templateInfo } from '../../templates/list.js'
import { isCustomized, lookInfo } from '../../templates/looks.js'
import {
  ArrowIcon, ColorsIcon, EntriesIcon, FontIcon, LayoutIcon, LeafIcon, PersonIcon, PhotoIcon, SpacingIcon, StarIcon, TemplatesIcon, TitleIcon,
} from '../Icons.jsx'
import { Thumbnail } from '../TemplatePicker.jsx'
import Segmented from '../Segmented.jsx'
import { DateFormats } from '../DateMenu.jsx'
import ColorMenu from '../ColorMenu.jsx'
import FontMenu from '../FontMenu.jsx'
import SpacingMenu from '../SpacingMenu.jsx'
import Select from '../form/Select.jsx'
import OptionTiles from './OptionTiles.jsx'
import { ContactPicture, DatePicture, DecorationPicture, LayoutPicture, LevelPicture, PhotoShapePicture, SkillsPicture, TitlePicture } from './pictures.jsx'

function Group({ title, icon: Icon, children }) {
  return (
    <details className="section design-group">
      <summary>
        <span className="section-icon"><Icon/></span>
        <div className="section-heading"><h2><span className="section-title">{title}</span></h2></div>
        <span className="section-arrow"><ArrowIcon/></span>
      </summary>
      <div className="section-content">{children}</div>
    </details>
  )
}

function Option({ title, children }) {
  return (
    <div className="design-option">
      <span className="menu-subtitle">{title}</span>
      {children}
    </div>
  )
}

// A Segmented for one design option; `labels` names each of its values (an object, or an array
// for the steps 1, 2, 3)
function Choice({ name, title, labels, design, onChange }) {
  const label = (value) => (Array.isArray(labels) ? labels[value - 1] : labels[value])
  return (
    <Option title={title}>
      <Segmented label={title} value={design[name]} onChange={(value) => onChange(name, value)}
        options={designChoices[name].map((value) => ({ value, label: label(value) }))}/>
    </Option>
  )
}

function Header({ design, onChange }) {
  const t = texts.design
  const contactLayouts = designChoices.contactLayout.map((value) => ({
    value, label: t.contactLayouts[value], picture: <ContactPicture layout={value}/>,
  }))
  // The separator parts the contact details (icons do that themselves) and the inline job title
  const separated = !design.contactIcons || design.jobTitlePlace === 'inline'
  return (
    <>
      <Choice name="headerAlign" title={t.headerAlign} labels={t.aligns} design={design} onChange={onChange}/>
      <Choice name="nameSize" title={t.nameSize} labels={t.sizes} design={design} onChange={onChange}/>
      <Choice name="jobTitlePlace" title={t.jobTitlePlace} labels={t.jobTitlePlaces} design={design} onChange={onChange}/>
      <Option title={t.contactLayout}>
        <OptionTiles label={t.contactLayout} options={contactLayouts} value={design.contactLayout}
          onChange={(value) => onChange('contactLayout', value)}/>
        <label className="switch-label design-switch">
          <span>{t.contactIcons}</span>
          <input type="checkbox" role="switch" className="toggle" checked={design.contactIcons}
            onChange={(e) => onChange('contactIcons', e.target.checked)}/>
        </label>
      </Option>
      {separated && (
        <Option title={t.contactSeparator}>
          <Segmented label={t.contactSeparator} value={design.contactSeparator} onChange={(value) => onChange('contactSeparator', value)}
            options={designChoices.contactSeparator.map((value) => ({
              value, label: <span className={`separator-mark ${value}`}/>, name: t.separatorNames[value],
            }))}/>
        </Option>
      )}
      <Option title={t.linkStyle}>
        <p className="menu-note">{t.linkNote}</p>
        <Segmented label={t.linkStyle} value={design.linkStyle} onChange={(value) => onChange('linkStyle', value)}
          options={designChoices.linkStyle.map((value) => ({ value, label: t.linkStyles[value] }))}/>
      </Option>
      <Choice name="headerFill" title={t.headerFill} labels={t.fills} design={design} onChange={onChange}/>
      {design.headerFill !== 'none' && (
        <Choice name="headerShape" title={t.headerShape} labels={t.headerShapes} design={design} onChange={onChange}/>
      )}
    </>
  )
}

function Switch({ name, title, design, onChange }) {
  return (
    <label className="switch-label design-switch">
      <span>{title}</span>
      <input type="checkbox" role="switch" className="toggle" checked={design[name]}
        onChange={(e) => onChange(name, e.target.checked)}/>
    </label>
  )
}

function Photo({ design, photo, onChange }) {
  const t = texts.design
  const shapes = designChoices.photoShape.map((value) => ({
    value, label: t.photoShapes[value], picture: <PhotoShapePicture shape={value}/>,
  }))
  const inSidebar = design.layout === 'sidebar' && design.photoPlace === 'sidebar'
  return (
    <>
      {photo !== 'shown' && <p className="menu-note">{t.photoNotes[photo]}</p>}
      {design.layout === 'sidebar' && (
        <Choice name="photoPlace" title={t.photoPlace} labels={t.photoPlaces} design={design} onChange={onChange}/>
      )}
      {/* A centred header has the photo above the name, and the sidebar's is centred in it */}
      {!inSidebar && design.headerAlign !== 'center' && (
        <Choice name="photoSide" title={t.photoSide} labels={t.sides} design={design} onChange={onChange}/>
      )}
      <Option title={t.photoShape}>
        <OptionTiles label={t.photoShape} options={shapes} value={design.photoShape} className="four"
          onChange={(value) => onChange('photoShape', value)}/>
      </Option>
      <Choice name="photoSize" title={t.photoSize} labels={t.sizes} design={design} onChange={onChange}/>
      <Option title={t.photoLook}>
        <Switch name="photoBorder" title={t.photoBorder} design={design} onChange={onChange}/>
        <Switch name="photoGrey" title={t.photoGrey} design={design} onChange={onChange}/>
      </Option>
    </>
  )
}

function Titles({ design, onChange }) {
  const t = texts.design
  const styles = designChoices.titleStyle.map((value) => ({
    value, label: t.titleStyles[value], picture: <TitlePicture style={value}/>,
  }))
  return (
    <>
      <Option title={t.titleStyle}>
        {design.layout === 'margin' && <p className="menu-note">{t.titleMarginNote}</p>}
        <OptionTiles label={t.titleStyle} options={styles} value={design.titleStyle} className="four"
          onChange={(value) => onChange('titleStyle', value)}/>
      </Option>
      <Choice name="titleCase" title={t.titleCase} labels={t.titleCases} design={design} onChange={onChange}/>
      <Choice name="titleSize" title={t.titleSize} labels={t.sizes} design={design} onChange={onChange}/>
      <Option title={t.titleExtras}>
        <Switch name="titleIcons" title={t.titleIcons} design={design} onChange={onChange}/>
      </Option>
    </>
  )
}

function Entries({ design, onChange }) {
  const t = texts.design
  const places = designChoices.datePlace.map((value) => ({
    value, label: t.datePlaces[value], picture: <DatePicture place={value}/>,
  }))
  const bullets = designChoices.bullet.map((value) => ({
    value,
    label: value === 'none' ? t.bulletNames.none : <span className={`bullet-mark ${value}`}/>,
    name: t.bulletNames[value],
  }))
  return (
    <>
      <Option title={t.datePlace}>
        <OptionTiles label={t.datePlace} options={places} value={design.datePlace} onChange={(value) => onChange('datePlace', value)}/>
        {design.datePlace === 'margin' && design.layout !== 'single' && <p className="menu-note design-after">{t.dateColumnNotes[design.layout]}</p>}
      </Option>
      <Option title={texts.tools.dateFormat}>
        <DateFormats design={design} onChange={onChange}/>
      </Option>
      <Choice name="entryOrder" title={t.entryOrder} labels={t.entryOrders} design={design} onChange={onChange}/>
      <Option title={t.bullet}>
        <Segmented label={t.bullet} value={design.bullet} onChange={(value) => onChange('bullet', value)} options={bullets}/>
      </Option>
      <Option title={t.titleExtras}>
        <Switch name="entryDivider" title={t.entryDivider} design={design} onChange={onChange}/>
        <Switch name="timeline" title={t.timeline} design={design} onChange={onChange}/>
      </Option>
    </>
  )
}

function Skills({ design, showLevels, onShowLevels, onChange }) {
  const t = texts.design
  const displays = designChoices.skillsDisplay.map((value) => ({
    value, label: t.skillsDisplays[value], picture: <SkillsPicture display={value}/>,
  }))
  const levels = designChoices.levelDisplay.map((value) => ({
    value, label: t.levelDisplays[value], picture: <LevelPicture kind={value}/>,
  }))
  return (
    <>
      <Option title={t.skillsDisplay}>
        <OptionTiles label={t.skillsDisplay} options={displays} value={design.skillsDisplay}
          onChange={(value) => onChange('skillsDisplay', value)}/>
      </Option>
      {design.skillsDisplay === 'columns' && (
        <Choice name="skillsColumns" title={t.skillsColumns} labels={t.columnCounts} design={design} onChange={onChange}/>
      )}
      <Option title={t.levelDisplay}>
        <label className="switch-label design-switch">
          <span>{t.showSkillLevels}</span>
          <input type="checkbox" role="switch" className="toggle" checked={showLevels}
            onChange={(e) => onShowLevels(e.target.checked)}/>
        </label>
        <OptionTiles label={t.levelDisplay} options={levels} value={design.levelDisplay}
          onChange={(value) => onChange('levelDisplay', value)}/>
        <p className="menu-note design-after">{design.levelDisplay === 'word' ? t.levelWordNote : t.levelDrawingNote}</p>
      </Option>
      <Choice name="languageLevelStyle" title={t.languageLevelStyle} labels={t.languageLevelStyles} design={design} onChange={onChange}/>
    </>
  )
}

function Colour({ design, defaultColor, onChange }) {
  const t = texts.design
  return (
    <>
      <Option title={t.colour}>
        <ColorMenu design={design} defaultColor={defaultColor} onChange={onChange}/>
      </Option>
      <Option title={t.accentUses}>
        {['accentName', 'accentTitles', 'accentLines', 'accentIcons', 'accentLinks'].map((name) => (
          <Switch key={name} name={name} title={t.accentParts[name]} design={design} onChange={onChange}/>
        ))}
      </Option>
    </>
  )
}

function Lettering({ design, defaultFont, onChange }) {
  const t = texts.design
  return (
    <>
      <FontMenu design={design} defaultFont={defaultFont} onChange={onChange}/>
      <Option title={t.headingFont}>
        <Select value={design.headingFont} aria-label={t.headingFont} onChange={(e) => onChange('headingFont', e.target.value)}>
          <option value="">{t.sameFont}</option>
          {fonts.map((font) => <option key={font.id} value={font.id}>{font.name}</option>)}
        </Select>
      </Option>
    </>
  )
}

function PageOptions({ design, onChange }) {
  const t = texts.design
  return (
    <>
      <Option title={t.pageSize}>
        <Segmented label={t.pageSize} value={design.pageSize} onChange={(value) => onChange('pageSize', value)}
          options={designChoices.pageSize.map((value) => ({ value, label: t.pageSizes[value || 'auto'] }))}/>
        <p className="menu-note design-after">{t.pageSizeNote(texts.common.paperSize)}</p>
      </Option>
      <Option title={t.titleExtras}>
        <Switch name="pageNumbers" title={t.pageNumbers} design={design} onChange={onChange}/>
      </Option>
    </>
  )
}

function Decoration({ design, onChange }) {
  const t = texts.design
  const motifs = designChoices.decoration.map((value) => ({
    value, label: t.decorations[value], picture: <DecorationPicture motif={value}/>,
  }))
  const motif = design.decoration
  return (
    <>
      <Option title={t.decoration}>
        <p className="menu-note">{t.decorationNote}</p>
        <OptionTiles label={t.decoration} options={motifs} value={motif} onChange={(value) => onChange('decoration', value)}/>
      </Option>
      {motif !== 'none' && (
        <Choice name="decorationStrength" title={t.decorationStrength} labels={t.decorationStrengths} design={design} onChange={onChange}/>
      )}
      {motif !== 'none' && motif !== 'frame' && (
        <Option title={t.decorationPlace}>
          <Segmented label={t.decorationPlace} value={design.decorationPlace} onChange={(value) => onChange('decorationPlace', value)}
            options={designChoices.decorationPlace.map((value) => ({ value, label: t.decorationPlaces[value] }))}/>
          {design.headerFill !== 'none' && <p className="menu-note design-after">{t.decorationBelowNote}</p>}
        </Option>
      )}
    </>
  )
}

function Structure({ design, sections, onChange }) {
  const t = texts.design
  const layouts = designChoices.layout.map((value) => ({
    value, label: t.layouts[value], picture: <LayoutPicture layout={value}/>,
  }))

  function toggleSection(key, on) {
    const rest = design.sidebarSections.filter((k) => k !== key)
    onChange('sidebarSections', on ? [...rest, key] : rest)
  }

  return (
    <>
      <Option title={t.layout}>
        <OptionTiles label={t.layout} options={layouts} value={design.layout} onChange={(value) => onChange('layout', value)}/>
      </Option>
      {design.layout === 'sidebar' && (
        <>
          <Choice name="sidebarSide" title={t.sidebarSide} labels={t.sides} design={design} onChange={onChange}/>
          <Choice name="sidebarWidth" title={t.sidebarWidth} labels={t.widths} design={design} onChange={onChange}/>
          <Choice name="sidebarFill" title={t.sidebarFill} labels={t.fills} design={design} onChange={onChange}/>
          <Option title={t.sidebarSections}>
            <p className="menu-note">{sections.length ? t.sidebarNote : t.noSections}</p>
            {sections.map(({ key, title }) => (
              <label key={key} className="switch-label design-switch">
                <span>{title}</span>
                <input type="checkbox" role="switch" className="toggle"
                  checked={design.sidebarSections.includes(key)} onChange={(e) => toggleSection(key, e.target.checked)}/>
              </label>
            ))}
          </Option>
        </>
      )}
    </>
  )
}

/**
 * «Modo diseño»: the customizer beside the full-screen preview. `sections`: the CV's filled
 * sections [{ key, title }], for the sidebar's switches; `photo`: 'shown', 'missing' or 'anonymous' (the CV hides it);
 * `showLevels`: the Skills section's «Mostrar el nivel» switch, changed with `onShowLevels(on)`.
 */
function DesignPanel({ template, design, sections, photo, showLevels, onShowLevels, onChange, onReset, onClose }) {
  const t = texts.design
  const look = lookInfo(template)
  const name = texts.templates[template] ?? template
  const customized = look && isCustomized(design, look)
  const info = templateInfo(template)

  return (
    <aside className="design-panel" aria-label={t.title}>
      <header className="design-head">
        <h2>{t.title}</h2>
        <button type="button" className="btn btn-primary btn-small" data-hint={t.doneHint} onClick={onClose}>{t.done}</button>
      </header>
      <div className="design-scroll">
        <div className="design-look">
          <Thumbnail id={template}/>
          <div className="design-look-text">
            <b>{name}</b>
            {look && <small>{texts.templateGroups[look.group]} · {t.layouts[look.design.layout]}</small>}
            {customized && <span className="section-badge">{t.custom}</span>}
          </div>
          {look && (
            <button type="button" className="btn btn-ghost btn-small design-reset" disabled={!customized}
              data-hint={t.resetHint(name)} onClick={onReset}>
              {t.reset}
            </button>
          )}
        </div>
        {look ? (
          <>
            <Group title={t.groups.structure} icon={LayoutIcon}>
              <Structure design={design} sections={sections} onChange={onChange}/>
            </Group>
            <Group title={t.groups.colour} icon={ColorsIcon}>
              <Colour design={design} defaultColor={info.defaultColor} onChange={onChange}/>
            </Group>
            <Group title={t.groups.font} icon={FontIcon}>
              <Lettering design={design} defaultFont={info.defaultFont} onChange={onChange}/>
            </Group>
            <Group title={t.groups.spacing} icon={SpacingIcon}>
              <SpacingMenu design={design} onChange={onChange}/>
            </Group>
            <Group title={t.groups.header} icon={PersonIcon}>
              <Header design={design} onChange={onChange}/>
            </Group>
            <Group title={t.groups.photo} icon={PhotoIcon}>
              <Photo design={design} photo={photo} onChange={onChange}/>
            </Group>
            <Group title={t.groups.titles} icon={TitleIcon}>
              <Titles design={design} onChange={onChange}/>
            </Group>
            <Group title={t.groups.entries} icon={EntriesIcon}>
              <Entries design={design} onChange={onChange}/>
            </Group>
            <Group title={t.groups.skills} icon={StarIcon}>
              <Skills design={design} showLevels={showLevels} onShowLevels={onShowLevels} onChange={onChange}/>
            </Group>
            <Group title={t.groups.page} icon={TemplatesIcon}>
              <PageOptions design={design} onChange={onChange}/>
            </Group>
            <Group title={t.groups.decoration} icon={LeafIcon}>
              <Decoration design={design} onChange={onChange}/>
            </Group>
          </>
        ) : (
          <p className="menu-note design-old">{t.oldTemplate}</p>
        )}
      </div>
    </aside>
  )
}

// memo: the CV changes on every keystroke, its design much less often
export default memo(DesignPanel)
