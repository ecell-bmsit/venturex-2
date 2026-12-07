const icons=import.meta.glob('../assets/os-icons/*.svg',{eager:true,query:'?url',import:'default'})
export default function PixelIcon({name,className=''}){return <img className={`os-pixel-icon ${className}`} src={icons[`../assets/os-icons/${name}.svg`]} alt="" aria-hidden="true" width="24" height="24" draggable="false"/>}
