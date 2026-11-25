import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import {
  IconBasket,
  IconBook,
  IconCalendar,
  IconChevronRight,
  IconSparkles,
  IconSprout,
} from '../components/icons.jsx'
import { describeRecipeType } from '../data/constants.js'
import { useData } from '../context/dataContext.js'
import { useMealPlan } from '../hooks/useMealPlan.js'
import {
  DAY_SHORT,
  addDays,
  isSameDay,
  startOfWeek,
  toISODate,
} from '../utils/date.js'

const today = new Date()

export default function Dashboard() {
  const { recipes, ingredients, shoppingItems, loading } = useData()
  const weekStart = startOfWeek(today)
  const { entries, loading: planLoading } = useMealPlan(toISODate(weekStart))

  const recipeById = new Map(recipes.map((recipe) => [recipe.id, recipe]))
  const dinnerByDate = new Map(
    entries
      .filter((entry) => entry.mealType === 'dinner')
      .map((entry) => [entry.date, entry.recipeId]),
  )

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(weekStart, index)
    const dinner = recipeById.get(dinnerByDate.get(toISODate(date)))
    return { date, dinner }
  })

  const plannedMeals = entries.length
  const lowStock = ingredients.filter((item) => item.status !== 'ok')
  const unchecked = shoppingItems.filter((item) => !item.checked)
  const checkedCount = shoppingItems.length - unchecked.length
  const progress = shoppingItems.length
    ? Math.round((checkedCount / shoppingItems.length) * 100)
    : 0

  const hour = today.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const stats = [
    {
      label: 'Recipes',
      value: recipes.length,
      icon: IconBook,
      foot: 'Tagged by meal type',
    },
    {
      label: 'Ingredients tracked',
      value: ingredients.length,
      icon: IconSprout,
      foot: `${lowStock.length} need restocking`,
    },
    {
      label: 'Meals planned',
      value: plannedMeals,
      icon: IconCalendar,
      foot: 'This week',
    },
    {
      label: 'Items to buy',
      value: unchecked.length,
      icon: IconBasket,
      foot: `${checkedCount} already checked`,
    },
  ]

  if (loading || planLoading) {
    return (
      <div className="page">
        <p className="muted">Loading your kitchen…</p>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader
        title={`${greeting}, chef 👋`}
        subtitle="Here's how your week is shaping up."
        actions={
          <Link to="/schedule" className="btn btn-primary">
            <IconSparkles size={16} />
            Generate schedule
          </Link>
        }
      />

      <section className="stat-grid" aria-label="Overview">
        {stats.map(({ label, value, icon: Icon, foot }) => (
          <article className="card stat" key={label}>
            <div className="stat-top">
              <span className="stat-icon">
                <Icon size={17} />
              </span>
            </div>
            <span className="stat-label">{label}</span>
            <span className="stat-value">{value}</span>
            <span className="stat-foot">{foot}</span>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="card">
          <div className="card-header">
            <h2 className="card-title">This week&apos;s dinners</h2>
            <Link to="/schedule" className="card-link">
              Open schedule
              <IconChevronRight size={13} />
            </Link>
          </div>
          <div className="list">
            {days.map(({ date, dinner }, index) => (
              <div className="list-row" key={date.toISOString()}>
                <div className={`day-pill${isSameDay(date, today) ? ' today' : ''}`}>
                  <span>{DAY_SHORT[index]}</span>
                  <span>{date.getDate()}</span>
                </div>
                <div className="list-main">
                  <span className="list-title">{dinner ? dinner.name : 'Nothing planned'}</span>
                  <span className="list-sub">
                    {dinner
                      ? `${describeRecipeType(dinner)}${
                          dinner.isOutside ? '' : ` · ${dinner.minutes} min`
                        }`
                      : 'Pick a recipe from your library'}
                  </span>
                </div>
                {dinner ? (
                  <span className="badge">{dinner.servings} servings</span>
                ) : (
                  <Link to="/recipes" className="btn btn-ghost btn-sm">
                    Add recipe
                  </Link>
                )}
              </div>
            ))}
          </div>
        </article>

        <div className="stack">
          <article className="card">
            <div className="card-header">
              <h2 className="card-title">Running low</h2>
              <Link to="/ingredients" className="card-link">
                Manage
              </Link>
            </div>
            <div className="list">
              {lowStock.slice(0, 4).map((item) => (
                <div className="list-row" key={item.id}>
                  <span className="food-dot" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <div className="list-main">
                    <span className="list-title">{item.name}</span>
                    <span className="list-sub">
                      {item.stock} {item.unit} left
                    </span>
                  </div>
                  <span
                    className={`badge ${item.status === 'out' ? 'badge-danger' : 'badge-warning'}`}
                  >
                    {item.status === 'out' ? 'Out' : 'Low'}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <h2 className="card-title">Shopping progress</h2>
              <Link to="/shopping-list" className="card-link">
                Open list
              </Link>
            </div>
            <div className="card-body stack-sm">
              <div className="summary-row">
                <span className="summary-value">{progress}%</span>
                <span className="muted">
                  {checkedCount}/{shoppingItems.length} items
                </span>
              </div>
              <div className="progress" role="presentation">
                <span style={{ width: `${progress}%` }} />
              </div>
              <span className="list-sub">
                Generated from this week&apos;s meal plan.
              </span>
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}
