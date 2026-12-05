import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { cvFromData, isPublicMode, setPublicMode, version } from './data/storage.js'
import {
  addVersion, addVersionSometimes, clearLibrary, createCv, deleteCv, listCvs, loadLibrary, readCv, readHistory,
  restoreCv, saveOpenCv, withoutImages,
} from './data/library.js'
import { baseName } from './data/file.js'
import MyCvs from './components/MyCvs.jsx'
import initialCv from './data/initialCv.js'
import texts, { language, sampleCvFor } from './locales/index.js'
import { samplePhoto } from './data/samplePhoto.js'
import { CvLanguage } from './components/form/cvLanguage.js'
import PersonalDetails from './components/form/PersonalDetails.jsx'
import LongText from './components/form/LongText.jsx'
import SignatureField from './components/form/SignatureField.jsx'
import Animated from './components/Animated.jsx'
import SectionLibrary from './components/form/SectionLibrary.jsx'
import StartCard from './components/form/StartCard.jsx'
import { isBlankCv, profileOrder, profiles } from './data/start.js'
import sections, { optionalSections, customFields, isCustomKey, newCustomKey } from './data/sections.js'
import { hasText, sectionTitle } from './templates/format.js'
import { lookInfo, withLook } from './templates/looks.js'
import Section from './components/form/Section.jsx'
import ListSection from './components/form/ListSection.jsx'
import SortableSections from './components/form/SortableSections.jsx'
import sectionIcons from './components/form/sectionIcons.js'
import { sectionSummary } from './components/form/sectionSummary.js'
import DownloadButton from './components/DownloadButton.jsx'
import ClearButton from './components/ClearButton.jsx'
import { PublicModeBar, PublicModeButton } from './components/PublicMode.jsx'
import ImportButton from './components/ImportButton.jsx'
import ExportButton from './components/ExportButton.jsx'
import PreviewPanel from './components/PreviewPanel.jsx'
import UndoToast from './components/UndoToast.jsx'
import HintLayer from './components/HintLayer.jsx'
import { UndoContext, insertAt } from './components/undo.js'
import Splitter from './components/Splitter.jsx'
import { prefersReducedMotion, useLeaving } from './components/useLeaving.js'
import { LayersIcon, PlusIcon } from './components/Icons.jsx'

// In ms
const saveDelay = 300
// Removals the undo notice keeps; older ones can no longer be brought back
const maxUndos = 10

function App() {
  // The CV last used in this browser (library.js), and its id among the saved ones
  const [opened] = useState(loadLibrary)
  const [cvId, setCvId] = useState(opened.id)
  const [cv, setCv] = useState(opened.cv)

  const [publicMode, setPublicModeState] = useState(isPublicMode)

  // The browser's space for this site ran out: saving failed, and the user is told once
  const [storageFull, setStorageFull] = useState(false)
  const save = useCallback((toSave) => {
    if (saveOpenCv(cvId, toSave) === 'full') setStorageFull(true)
    else addVersionSometimes(cvId, toSave)
  }, [cvId])

  // Saving writes the whole CV, photo included, so it waits for a pause in typing instead of
  // running on every key. Also on a change of mode, so the CV moves to its new place (see
  // setPublicMode). `unsaved` is what still waits: it is saved at once if the tab is hidden or
  // closed meanwhile, so nothing is lost.
  const unsaved = useRef(null)
  useEffect(() => {
    unsaved.current = cv
    const timer = setTimeout(() => {
      save(cv)
      unsaved.current = null
    }, saveDelay)
    return () => clearTimeout(timer)
  }, [cv, publicMode, save])

  useEffect(() => {
    function saveNow() {
      if (!unsaved.current) return
      save(unsaved.current)
      unsaved.current = null
    }
    function handleVisibility() {
      if (document.visibilityState === 'hidden') saveNow()
    }
    window.addEventListener('pagehide', saveNow)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('pagehide', saveNow)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [save])

  // Only what changes in this visit animates, never on page load
  const [publicAnimated, setPublicAnimated] = useState(false)
  const [publicButtonLeaving, setPublicButtonLeaving] = useState(false)
  const { isLeaving: isPublicLeaving, leave: leavePublic, left: publicLeft } = useLeaving()

  function changePublicMode(on) {
    setPublicMode(on)
    setPublicModeState(on)
  }

  // The button shrinks away while the strip slides out from under the top bar
  function turnOnPublicMode() {
    setPublicAnimated(true)
    if (!prefersReducedMotion()) setPublicButtonLeaving(true)
    changePublicMode(true)
  }

  // The strip hides behind the top bar first; the mode changes once it has gone
  function turnOffPublicMode() {
    setPublicAnimated(true)
    leavePublic('bar', () => changePublicMode(false))
  }

  // Optional sections the user added in this visit and has not filled yet. Those with content
  // are always shown, so this does not need to be saved in the CV.
  const [addedSections, setAddedSections] = useState([])
  const { isLeaving: isSectionLeaving, leave: leaveSection, left: sectionLeft } = useLeaving()

  // «¿Cómo empiezas?» card: on an empty CV, until it is closed or the user writes something
  // (then it does not come back in this visit, even if the CV is emptied again). `profile`: the
  // one picked, which can be changed while the card shows. Neither is saved.
  const [start, setStart] = useState(() => ({ closed: !isBlankCv(opened.cv), shown: isBlankCv(opened.cv), appear: false }))
  const [profile, setProfile] = useState(null)
  if (!start.closed && !isBlankCv(cv)) setStart({ ...start, closed: true })

  function chooseProfile(id) {
    setCv((previous) => ({ ...previous, sectionOrder: profileOrder(id, previous.sectionOrder) }))
    // The CV is empty, so the sections the previous choice added hold nothing
    const before = profiles[profile]?.add ?? []
    setAddedSections((added) => [
      ...added.filter((key) => !before.includes(key)),
      ...profiles[id].add.filter((key) => !added.includes(key) || before.includes(key)),
    ])
    setProfile(id)
  }

  // Removals that can still be undone, oldest first ({ id, message, restore }), and the one the
  // notice shows. Each can be undone on its own, in any order: a restore only puts back its own
  // thing, with functional updates.
  const [undos, setUndos] = useState({ list: [], shown: -1 })
  const closeUndo = useCallback(() => setUndos({ list: [], shown: -1 }), [])
  const showUndo = useCallback((shown) => setUndos((current) => ({ ...current, shown })), [])

  // Stable (useCallback), like the change functions below: the form's sections only redraw when
  // what they receive changes (memo), and a new function on every render would count as a change
  const offerUndo = useCallback((message, restore) => {
    setUndos(({ list }) => {
      const next = [...list, { id: crypto.randomUUID(), message, restore }].slice(-maxUndos)
      return { list: next, shown: next.length - 1 }
    })
  }, [])

  const runUndo = useCallback(() => {
    const undo = undos.list[undos.shown]
    if (!undo) return
    // Outside the state update, which React may run twice
    undo.restore()
    setUndos(({ list, shown }) => {
      const next = list.filter((other) => other.id !== undo.id)
      return { list: next, shown: Math.min(shown, next.length - 1) }
    })
  }, [undos])

  // Ctrl+Z outside the fields; inside them it is the browser's own undo of the typing
  useEffect(() => {
    if (!undos.list.length) return
    function handleKeyDown(e) {
      const typing = e.target.closest('input, textarea, select, [contenteditable="true"]')
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !typing) {
        e.preventDefault()
        runUndo()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undos, runUndo])

  // The bar floats over the panels, which start their content below it. Its height changes when
  // the public mode strip slides in or the bar wraps on a narrow window, so it is measured.
  const topLayer = useRef(null)
  useEffect(() => {
    const layer = topLayer.current
    const observer = new ResizeObserver(() => {
      layer.parentElement.style.setProperty('--top-height', `${layer.offsetHeight}px`)
    })
    observer.observe(layer)
    return () => observer.disconnect()
  }, [])

  // Changes always start from the latest version of the CV (previous), not from `cv`.
  // That way, if two changes arrive almost at once (e.g. the photo, which takes a moment
  // to resize), the second one does not wipe out the first.
  // `value` can also be a function of the section's latest value: an item that fades out is
  // removed a moment later, and by then the user may have typed something else
  const changeSection = useCallback((key, value) => {
    setCv((previous) => ({ ...previous, [key]: typeof value === 'function' ? value(previous[key]) : value }))
  }, [])

  // One onChange per section, made once and kept, so its section (memo) can skip redrawing
  const sectionChangers = useRef(new Map())
  function changerFor(key) {
    if (!sectionChangers.current.has(key)) sectionChangers.current.set(key, (value) => changeSection(key, value))
    return sectionChangers.current.get(key)
  }

  const changeDesign = useCallback((field, value) => {
    setCv((previous) => ({ ...previous, design: { ...previous.design, [field]: value } }))
  }, [])

  // The same switch as at the top of Skills, also offered in «Modo diseño»
  const changeShowLevels = useCallback((on) => {
    changeSection('sectionSettings', (settings) => ({ ...settings, skills: { ...settings.skills, hideLevel: !on } }))
  }, [changeSection])

  // The CV's language (only its PDF's fixed texts; the site keeps its own)
  const changeLanguage = useCallback((code) => changeSection('language', code), [changeSection])

  // Like changeSection, `value` can be a function of the field's latest value
  const changePersonal = useCallback((field, value) => {
    setCv((previous) => {
      const next = typeof value === 'function' ? value(previous.personal[field]) : value
      return { ...previous, personal: { ...previous.personal, [field]: next } }
    })
  }, [])

  const changeSignature = useCallback((field, value) => {
    changeSection('signature', (signature) => ({ ...signature, [field]: value }))
  }, [changeSection])

  // The CV as last drawn, for stable callbacks that must know what they replace (changeTemplate)
  const latestCv = useRef(cv)
  useEffect(() => {
    latestCv.current = cv
  }, [cv])

  // A new template or look starts with its own colour, font and options, so it looks like its
  // thumbnail. That wipes the user's own options, so «Deshacer» brings back the previous design.
  const changeTemplate = useCallback((id) => {
    const { template, design } = latestCv.current
    if (id === template) return
    const look = lookInfo(id)
    setCv((previous) => ({
      ...previous,
      template: id,
      design: look ? withLook(previous.design, look) : { ...previous.design, color: '', font: '' },
    }))
    offerUndo(texts.undo.template(texts.templates[id] ?? id), () => {
      setCv((previous) => ({ ...previous, template, design }))
    })
  }, [offerUndo])

  // «Restablecer» in «Modo diseño»: the look's own design again, with «Deshacer»
  const resetDesign = useCallback(() => {
    const { template, design } = latestCv.current
    const look = lookInfo(template)
    if (!look) return
    setCv((previous) => ({ ...previous, design: withLook(previous.design, look) }))
    offerUndo(texts.design.resetUndo(texts.templates[template] ?? template), () => {
      setCv((previous) => ({ ...previous, design }))
    })
  }, [offerUndo])

  // What is still waiting to be saved of the open CV, written now (before opening another)
  function saveNow() {
    if (unsaved.current) save(unsaved.current)
    unsaved.current = null
  }

  // Each CV shown (another one, or an older version of this one) gets a new form key, so every
  // part of the form starts afresh
  const [formRound, setFormRound] = useState(0)

  // Shows another CV, or another version of this one. Pending «Deshacer» go: they would change
  // what is shown now, not what they came from.
  function show(id, nextCv) {
    setCvId(id)
    setCv(nextCv)
    setFormRound((round) => round + 1)
    setAddedSections([])
    const blank = isBlankCv(nextCv)
    setStart({ closed: !blank, shown: blank, appear: true })
    setProfile(null)
    closeUndo()
  }

  // An older version comes back with today's photo and signature (the history keeps no images).
  // What was there is kept as a version first, so this can also be undone from the history.
  function restoreVersion(time, label) {
    const older = readHistory(cvId).find((entry) => entry.time === time)
    if (!older) return
    addVersion(cvId, cv)
    const restored = cvFromData({
      version,
      cv: {
        ...older.cv,
        personal: { ...older.cv.personal, photo: cv.personal.photo },
        signature: { ...older.cv.signature, image: cv.signature.image },
      },
    })
    if (!restored) return
    const current = cv
    show(cvId, restored)
    offerUndo(texts.undo.version(label), () => show(cvId, current))
  }

  function openCv(id) {
    const next = readCv(id)
    if (!next) return
    saveNow()
    show(id, next)
  }

  // A new CV starts empty but keeps the look chosen (template and design are not personal data)
  const blankCv = () => ({ ...initialCv, template: cv.template, design: cv.design })

  // Saved straight away, so it is in the list even if the tab closes at once
  function addCv(newCv) {
    saveNow()
    const { id, status } = createCv(newCv)
    if (status === 'full') setStorageFull(true)
    show(id, newCv)
  }

  // The sample CV, in the look chosen now, as a CV of its own. An empty open CV gives way to it,
  // so no blank CV is left behind; otherwise the user's CV stays in «Mis CV».
  function openExample() {
    const sample = sampleCvFor(language)
    const example = {
      ...sample,
      template: cv.template,
      design: cv.design,
      fileName: texts.myCvs.exampleName,
      personal: { ...sample.personal, photo: samplePhoto() },
    }
    if (isBlankCv(cv)) show(cvId, example)
    else addCv(example)
  }

  function duplicateCv(id) {
    const source = id === cvId ? cv : readCv(id)
    if (source) addCv({ ...source, fileName: texts.myCvs.copyName(baseName(source)) })
  }

  function removeCv(id, name) {
    const wasOpen = id === cvId
    // The open one is not saved again: it is being deleted
    if (wasOpen) unsaved.current = null
    else saveNow()
    const removed = deleteCv(id)
    if (wasOpen) {
      const next = listCvs().map((entry) => ({ id: entry.id, cv: readCv(entry.id) })).find((entry) => entry.cv)
      if (next) show(next.id, next.cv)
      else addCv(blankCv())
    }
    offerUndo(texts.undo.cv(name), () => {
      restoreCv(removed)
      if (wasOpen) openCv(removed.entry.id)
    })
  }

  // «Borrar todo»: every CV leaves this browser; a new empty one stays open
  function clearAll() {
    unsaved.current = null
    clearLibrary()
    addCv(blankCv())
  }

  // Public computer mode: leaves nothing behind, not even what "Deshacer" could bring back.
  // Then the mode turns off, as there is nothing left to protect.
  function finishPublicSession() {
    // Erased before the mode turns off, which would otherwise carry them back to localStorage
    clearLibrary()
    setCv(initialCv)
    setAddedSections([])
    setStart({ closed: false, shown: true, appear: true })
    setProfile(null)
    closeUndo()
  }

  const hasContent = (key) => (key === 'references' && cv.referencesOnRequest)
    || (Array.isArray(cv[key]) ? cv[key].length > 0 : hasText(cv[key]))
  const visibleOrder = cv.sectionOrder.filter(
    (key) => !optionalSections.includes(key) || hasContent(key) || addedSections.includes(key),
  )
  const hiddenSections = optionalSections.filter((key) => !visibleOrder.includes(key))

  // Signature and footer: not sections of the order, they have fixed places in the CV
  const closingSections = ['signature', 'footer']
  const hasClosing = (key) => (key === 'signature' ? Object.values(cv.signature).some(Boolean) : hasText(cv.footer))
  const visibleClosing = closingSections.filter((key) => hasClosing(key) || addedSections.includes(key))
  const hiddenClosing = closingSections.filter((key) => !visibleClosing.includes(key))

  // Dragging only sees the visible sections; hidden ones keep their place in the full order
  function reorderVisible(newVisible) {
    let next = 0
    changeSection('sectionOrder', cv.sectionOrder.map((key) => (visibleOrder.includes(key) ? newVisible[next++] : key)))
  }

  // The new section goes right after the last visible one, just above the "+" buttons the
  // user clicked, instead of somewhere up the form
  function addSection(key) {
    const lastVisible = visibleOrder[visibleOrder.length - 1]
    const order = cv.sectionOrder.filter((k) => k !== key)
    order.splice(order.indexOf(lastVisible) + 1, 0, key)
    changeSection('sectionOrder', order)
    setAddedSections((added) => [...added, key])
  }

  function addCustomSection(type) {
    const key = newCustomKey()
    changeSection(key, type === 'list' ? [] : '')
    addSection(key)
  }

  // A custom section is deleted for good: its content, its place and its settings
  function deleteCustomSection(key) {
    setCv((previous) => {
      const next = { ...previous, sectionOrder: previous.sectionOrder.filter((k) => k !== key) }
      delete next[key]
      next.sectionSettings = { ...previous.sectionSettings }
      delete next.sectionSettings[key]
      return next
    })
  }

  // The section fades out and shrinks first; its content is cleared once it has gone. Instead of
  // asking before, the notice lets the user bring back whatever it had.
  function removeSection(key) {
    const custom = isCustomKey(key)
    const filled = (closingSections.includes(key) ? hasClosing(key) : hasContent(key))
      || (custom && hasText(cv.sectionSettings[key]?.title))
    const saved = {
      content: cv[key],
      onRequest: cv.referencesOnRequest,
      index: cv.sectionOrder.indexOf(key),
      settings: cv.sectionSettings[key],
    }
    const title = sectionTitle(cv, key)
    leaveSection(key, () => {
      if (custom) deleteCustomSection(key)
      else changeSection(key, initialCv[key])
      if (key === 'references') changeSection('referencesOnRequest', false)
      setAddedSections((added) => added.filter((k) => k !== key))
      if (filled) offerUndo(texts.undo.section(title), () => restoreSection(key, saved))
    })
  }

  // What comes back has content (or, for a custom section, its place in the order), so it is
  // shown without adding it to addedSections
  function restoreSection(key, saved) {
    setCv((previous) => {
      const next = { ...previous, [key]: saved.content }
      if (key === 'references') next.referencesOnRequest = saved.onRequest
      if (isCustomKey(key)) {
        next.sectionOrder = insertAt(previous.sectionOrder.filter((k) => k !== key), saved.index, key)
        next.sectionSettings = { ...previous.sectionSettings, [key]: saved.settings }
      }
      return next
    })
  }

  function changeSectionSetting(key, name, value) {
    changeSection('sectionSettings', (settings) => ({ ...settings, [key]: { ...settings[key], [name]: value } }))
  }

  function sectionProps(key) {
    const summary = sectionSummary(key, cv)
    const hidden = Boolean(cv.sectionSettings[key]?.hidden)
    const custom = isCustomKey(key)
    return {
      // The usual title; the one the user wrote is customTitle
      title: custom ? texts.customSection.untitled : texts[key].title,
      icon: custom ? LayersIcon : sectionIcons[key],
      // A new custom section asks for its title straight away
      startRenaming: custom && addedSections.includes(key),
      // Whether it has content (its icon fills in); the summary text itself is not shown
      filled: summary !== '',
      hidden,
      customTitle: cv.sectionSettings[key]?.title ?? '',
      // The personal details always go in the CV, with their usual title
      onRename: key === 'personal' ? undefined : (title) => changeSectionSetting(key, 'title', title),
      onToggleHidden: key === 'personal' ? undefined : () => changeSectionSetting(key, 'hidden', !hidden),
    }
  }

  function sectionContent(key) {
    if (isCustomKey(key)) {
      return Array.isArray(cv[key])
        // Its labels come from texts.customSection, as it has none of its own
        ? <ListSection sectionKey="customSection" fields={customFields} list={cv[key]} onChange={changerFor(key)}/>
        : <LongText label={sectionTitle(cv, key)} value={cv[key]} hint={texts.customSection.hint} onChange={changerFor(key)}/>
    }
    const listSection = sections.find((section) => section.key === key)
    if (!listSection) {
      return <LongText label={sectionTitle(cv, key)} value={cv[key]} hint={texts[key].hint} onChange={changerFor(key)}/>
    }
    const list = (
      <ListSection
        sectionKey={key}
        fields={listSection.fields}
        hiddenField={key === 'skills' && cv.sectionSettings.skills?.hideLevel ? 'level' : undefined}
        list={cv[key]}
        onChange={changerFor(key)}
      />
    )
    if (key === 'skills') {
      return (
        <>
          <p className="field-tip section-tip">{texts.tips.skills}</p>
          <label className="switch-label section-switch">
            <input
              type="checkbox"
              role="switch"
              className="toggle"
              checked={!cv.sectionSettings.skills?.hideLevel}
              onChange={(e) => changeSectionSetting('skills', 'hideLevel', !e.target.checked)}
            />
            {texts.skills.showLevel}
          </label>
          {list}
        </>
      )
    }
    if (key !== 'references') return list
    // The list is kept while hidden, so unticking brings it back
    return (
      <>
        <label className="switch-label references-on-request">
          <input
            type="checkbox"
            role="switch"
            className="toggle"
            checked={cv.referencesOnRequest}
            onChange={(e) => changeSection('referencesOnRequest', e.target.checked)}
          />
          {texts.references.onRequest}
        </label>
        {!cv.referencesOnRequest && list}
      </>
    )
  }

  return (
    <UndoContext value={offerUndo}>
      {/* Every field inherits it; set here because Firefox only checks multi-line boxes on its own */}
      <div className="app" spellCheck>
        <div className="top-layer" ref={topLayer}>
          <header className="topbar frost-behind">
            {/* Temporary logo: it will link to the home page once there is one */}
            <div className="topbar-start">
              <a href="/" className="logo">{texts.app.title}</a>
              <MyCvs openId={cvId} openName={baseName(cv)} onOpen={openCv} onNew={() => addCv(blankCv())} onExample={openExample}
                onDuplicate={duplicateCv} onRemove={removeCv} onRestore={restoreVersion}
                // Versions equal to what is open now are left out: restoring them would change nothing
                readVersions={() => {
                  const now = JSON.stringify(withoutImages(cv))
                  return readHistory(cvId).filter((entry) => JSON.stringify(entry.cv) !== now)
                }}/>
            </div>
            <input
              className="file-name"
              spellCheck={false}
              aria-label={texts.file.name}
              // While empty it shows the automatic name, the one «Mis CV» lists ('CV - Ana Pérez')
              placeholder={baseName({ ...cv, fileName: '' })}
              value={cv.fileName}
              onChange={(e) => changeSection('fileName', e.target.value)}
            />
            <div className="actions">
              {(!publicMode || publicButtonLeaving) && (
                <PublicModeButton
                  appear={publicAnimated}
                  leaving={publicButtonLeaving}
                  onLeft={() => setPublicButtonLeaving(false)}
                  onTurnOn={turnOnPublicMode}
                />
              )}
              <ClearButton onClear={clearAll}/>
              <span className="actions-divider" aria-hidden="true"/>
              <ImportButton onImport={addCv}/>
              <ExportButton cv={cv}/>
              <DownloadButton cv={cv} publicMode={publicMode} storageFull={storageFull}/>
            </div>
          </header>
          {publicMode && (
            <PublicModeBar
              appear={publicAnimated}
              leaving={isPublicLeaving('bar')}
              onLeft={() => publicLeft('bar')}
              onFinish={() => {
                finishPublicSession()
                turnOffPublicMode()
              }}
              onTurnOff={turnOffPublicMode}
            />
          )}
        </div>
        <main className="workspace">
          {/* A new key when another CV opens: every part of the form starts afresh */}
          <section className="form-panel" key={`${cvId}:${formRound}`}>
            <CvLanguage value={cv.language || language}>
            {start.shown && (
              <Animated appear={start.appear} leaving={start.closed} onLeft={() => setStart({ ...start, shown: false })}>
                <StartCard chosen={profile} onChoose={chooseProfile} onClose={() => setStart({ ...start, closed: true })}
                  onExample={openExample}/>
              </Animated>
            )}
            <Section title={texts.personal.title} open {...sectionProps('personal')}>
              <div className="anonymous-switch">
                <label className="switch-label">
                  <input
                    type="checkbox"
                    role="switch"
                    className="toggle"
                    checked={cv.anonymous}
                    aria-describedby="anonymous-tip"
                    onChange={(e) => changeSection('anonymous', e.target.checked)}
                  />
                  {texts.anonymous.label}
                </label>
                <p className="field-tip" id="anonymous-tip">{texts.anonymous.tip}</p>
              </div>
              <PersonalDetails data={cv.personal} onChange={changePersonal}/>
            </Section>
            <SortableSections
              order={visibleOrder}
              onReorder={reorderVisible}
              renderContent={sectionContent}
              sectionProps={sectionProps}
              removable={[...optionalSections, ...visibleOrder.filter(isCustomKey)]}
              titleOf={(key) => sectionTitle(cv, key)}
              onRemove={removeSection}
              openKeys={addedSections}
              isLeaving={isSectionLeaving}
              onLeft={sectionLeft}
            />
            {visibleClosing.map((key) => (
              <Animated key={key} appear={addedSections.includes(key)} leaving={isSectionLeaving(key)} onLeft={() => sectionLeft(key)}>
                <Section
                  title={texts[key].title}
                  icon={sectionIcons[key]}
                  filled={hasClosing(key)}
                  open={addedSections.includes(key) || undefined}
                  onRemove={() => removeSection(key)}
                >
                  {key === 'signature'
                    ? <SignatureField value={cv.signature} onChange={changeSignature}/>
                    : (
                      <>
                        <label>
                          {texts.footer.label}
                          <textarea className="long-text" rows={4} placeholder={texts.footer.hint} value={cv.footer}
                            onChange={(e) => changeSection('footer', e.target.value)}/>
                        </label>
                        <div className="chips footer-actions">
                          <button type="button" className="chip" onClick={() => changeSection('footer', texts.footer.dataProtection)}>
                            <span className="chip-plus"><PlusIcon/></span>{texts.footer.useDataProtection}
                          </button>
                        </div>
                      </>
                    )}
                </Section>
              </Animated>
            ))}
            {/* Always there: custom sections can be added as many times as the user wants */}
            <SectionLibrary
              keys={[...hiddenSections, ...hiddenClosing]}
              onAdd={(key) => (closingSections.includes(key) ? setAddedSections((added) => [...added, key]) : addSection(key))}
              onAddCustom={addCustomSection}
            />
            </CvLanguage>
          </section>
          <Splitter/>
          <PreviewPanel cv={cv} onTemplateChange={changeTemplate} onDesignChange={changeDesign}
            onDesignReset={resetDesign} onShowLevels={changeShowLevels} onLanguageChange={changeLanguage}/>
        </main>
        <UndoToast undos={undos.list} shown={undos.shown} onShow={showUndo} onUndo={runUndo} onClose={closeUndo}/>
        <HintLayer/>
      </div>
    </UndoContext>
  )
}

export default App
