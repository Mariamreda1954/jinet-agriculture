'use client'
import { newsCategories } from '@/content/news'
import { productCategories } from '@/content/products'
import { governorates, statuses } from '@/content/projects'
import type { Items } from '@/lib/api'
import { monthName } from '@/lib/format'
import { english } from './kinds'
import { Choice, Choices, Confirmed, Fact, Line, Pair, Part, Rows } from './parts'
import { PhotoField, PhotosField } from './PhotoField'

const both = () => ({ en: '', ar: '' })

export const NewsFields = () => (
  <>
    <Pair name="title" label="Title" />
    <div className="grid gap-6 md:grid-cols-2">
      <Choice name="category" label="Category" options={english(newsCategories)} />
      <Fact name="date.verified" what="Date"><Line name="date.value" label="Date" type="date" /></Fact>
    </div>
    <Pair name="summary" label="Summary" look="box" rows={3} />
    <Pair name="body" label="Article" look="box" rows={10} hint="One paragraph per line." />
    <PhotoField name="photo" label="Photo" />
  </>
)

const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: monthName(i + 1, 'en') }))
export const ProductFields = () => (
  <>
    <Pair name="title" label="Title" />
    <Choice name="category" label="Category" options={english(productCategories)} />
    <Pair name="summary" label="Summary" look="box" rows={3} />
    <Pair name="body" label="Description" look="box" hint="One paragraph per line." />
    <Choices name="months" label="Months available" options={months} />
    <Pair name="varieties" label="Varieties" look="box" optional hint="One per line." />
    <Pair name="packaging" label="Packaging" look="box" optional hint="One per line." />
    <Fact name="markets.verified" what="Export markets"><Pair name="markets.value" label="Export markets" look="box" optional hint="One per line." /></Fact>
    <PhotoField name="photo" label="Main photo" />
    <PhotosField name="photos" label="More photos" max={3} />
  </>
)

const block = () => ({ title: both(), text: both() })
export const ServiceFields = () => (
  <>
    <Pair name="title" label="Title" hint="For the menu and the top of its page." />
    <Pair name="summary" label="Summary" look="box" rows={3} hint="Under the title, and in search results." />
    <Part title="In the numbered list">
      <Pair name="listTitle" label="Title in the list" optional hint="Without it, the title is used." />
      <Pair name="listText" label="Short text in the list" look="box" rows={3} />
    </Part>
    <Part title="On its page">
      <Pair name="overview" label="Overview" look="box" hint="One paragraph per line." />
      <Pair name="why" label="Why it matters" look="box" optional hint="One paragraph per line." />
      <Pair name="technologies" label="Technologies" look="box" optional hint="One per line." />
      <Rows name="steps" label="Steps" one="Step" empty={block()}>{(path) => <><Pair name={`${path}.title`} label="Step title" /><Pair name={`${path}.text`} label="Step text" look="box" rows={3} /></>}</Rows>
      <Rows name="benefits" label="Benefits" one="Benefit" empty={block()}>{(path) => <><Pair name={`${path}.title`} label="Benefit title" /><Pair name={`${path}.text`} label="Benefit text" look="box" rows={3} /></>}</Rows>
      <Rows name="questions" label="Questions" one="Question" empty={{ question: both(), answer: both(), verified: false }}>
        {(path, number) => <><Pair name={`${path}.question`} label="Question" /><Pair name={`${path}.answer`} label="Answer" look="box" rows={3} /><Confirmed name={`${path}.verified`} what={`Question ${number}`} /></>}
      </Rows>
      <PhotoField name="photo" label="Main photo" />
      <PhotosField name="photos" label="More photos" max={3} />
    </Part>
  </>
)

export const ProjectFields = ({ services }: { services: Items['services'][] }) => (
  <>
    <Pair name="title" label="Title" />
    <div className="grid gap-6 md:grid-cols-2">
      <Choice name="governorate" label="Governorate" options={english(governorates).toSorted((a, b) => a.label.localeCompare(b.label))} />
      <Choice name="progress" label="Progress" options={english(statuses)} />
    </div>
    <Choices name="serviceIds" label="Services" optional options={services.map(({ id, title }) => ({ value: id, label: title.en }))} />
    <Part title="Facts">
      <Pair name="crops" label="Crops" optional />
      <Pair name="irrigation" label="Irrigation" optional />
      <Fact name="area.verified" what="Size"><Pair name="area.value" label="Size" optional hint="With its unit, such as 5,000 feddans." /></Fact>
      <div className="grid gap-6 md:grid-cols-2">
        <Fact name="year.verified" what="Year"><Line name="year.value" label="Year" inputMode="numeric" optional /></Fact>
        <Fact name="jobsCreated.verified" what="Jobs created"><Line name="jobsCreated.value" label="Jobs created" inputMode="numeric" optional /></Fact>
      </div>
    </Part>
    <Part title="The story">
      <Pair name="challenge" label="Challenge" look="box" />
      <Pair name="solution" label="Solution" look="box" />
      <Pair name="result" label="Result" look="box" />
    </Part>
    <Part title="Photos">
      <PhotoField name="photo" label="Main photo" />
      <PhotosField name="photos" label="More photos" max={6} />
      <div className="flex flex-wrap gap-x-12 gap-y-6">
        <PhotoField name="beforeAfter.before" label="Before" optional />
        <PhotoField name="beforeAfter.after" label="After" optional />
      </div>
    </Part>
  </>
)
