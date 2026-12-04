import { Svg, Path } from '@react-pdf/renderer'

// Hand-made vector icons: they stay sharp in the PDF and need no image licence.
const paths = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  email: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z M3 7l9 6 9-6',
  website: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c3 3.5 3 14.5 0 18 M12 3c-3 3.5-3 14.5 0 18',
  linkedin: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8 10v7 M8 7v.01 M12 17v-7 M12 13a3 3 0 0 1 6 0v4',
  // Generic shapes, not the networks' logos
  github: 'M8 8l-4 4 4 4 M16 8l4 4-4 4 M13.5 6l-3 12',
  behance: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1-.8-1.4-.8-2.2 0-.9.8-1.3 1.6-1.3H17a4 4 0 0 0 4-4c0-5-4-9-9-9z M7.5 11v.01 M10 7.5v.01 M14.5 7.5v.01',
  x: 'M5 4l14 16 M19 4L5 20',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M17 6.5v.01',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  address: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z M12 6.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z',
  person: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7',
  briefcase: 'M4 8h16v11H4z M9 8V5h6v3 M4 13h16',
  education: 'M2 9l10-5 10 5-10 5z M6 11v5c3 2 9 2 12 0v-5',
  star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z',
  chat: 'M4 5h16v11H9l-5 4z',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 11v5 M12 8v.01',
}

export function PdfIcon({ name, size = 10, color = '#222', strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[name] ?? paths.info}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

// The form's section icons (components/form/sectionIcons.js), redrawn as single paths for the
// PDF: keep both in step. A custom section gets the list.
const sectionPaths = {
  personal: paths.person,
  profile: 'M4 6h16M4 12h16M4 18h10',
  education: 'M2 9l10-5 10 5-10 5-10-5z M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5',
  experience: 'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M3 13h18',
  skills: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  languages: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
  hobbies: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  courses: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2V5z M4 19a2 2 0 0 1 2-2h14',
  internships: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z M8 17c.6-2 2.1-3 4-3s3.4 1 4 3',
  activities: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  certificates: 'M12 4a5 5 0 1 0 0 10a5 5 0 1 0 0-10z M9 13.5L8 21l4-2 4 2-1-7.5',
  qualities: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  achievements: 'M8 4h8v5a4 4 0 0 1-8 0V4z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M8 21h8 M10 17h4',
  projects: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z',
  volunteering: 'M8 12V6a1.5 1.5 0 0 1 3 0v5 M11 11V4.5a1.5 1.5 0 0 1 3 0V11 M14 11V6a1.5 1.5 0 0 1 3 0v5 M17 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7l-2.8-4.4a1.5 1.5 0 0 1 2.5-1.7L8 14',
  awards: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16v4 M17 18h4',
  publications: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M7 8h10 M7 12h4 M7 16h4 M14 12h3v4h-3z',
  references: 'M9 4.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6 M16 4.6a3.5 3.5 0 0 1 0 6.8 M18 14.3c2.1.8 3.5 2.9 3.5 5.7',
  custom: 'M9 6h11 M9 12h11 M9 18h11 M4.5 6v.01 M4.5 12v.01 M4.5 18v.01',
}

/** A section's icon (`section`: its key, as in initialCv.js; custom sections get the list). */
export function SectionIcon({ section, size, color }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={sectionPaths[section] ?? sectionPaths.custom} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  )
}
