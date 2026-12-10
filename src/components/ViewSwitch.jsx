import './viewswitch.css'

// 3D / 2D switch, always centred at the top
export default function ViewSwitch({ flat, onChange }) {
  return (
    <div className="viewswitch" role="group" aria-label="View mode">
      <button aria-pressed={!flat} onClick={() => flat && onChange(false)}>3D</button>
      <button aria-pressed={flat} onClick={() => !flat && onChange(true)}>2D</button>
    </div>
  )
}
