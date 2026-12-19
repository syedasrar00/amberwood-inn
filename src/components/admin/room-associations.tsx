import {ImagePicker,type Asset} from './image-picker';
import {saveAssociations} from '@/features/administration/operations';
type Option={id:string;label:string};
export function RoomAssociations({room,media,amenities,selectedMedia,selectedAmenities}:{room:string;media:Asset[];amenities:Option[];selectedMedia:string[];selectedAmenities:string[]}){
 return <><h2 id="room-gallery">Room gallery and amenities</h2><form className="form-grid" action={saveAssociations.bind(null,room)}>
 {Array.from({length:Math.max(6,selectedMedia.length)},(_,index)=><ImagePicker key={index} label={'Gallery image '+(index+1)} name="media" value={selectedMedia[index]||''} assets={media} room/>)}
 <fieldset className="wide"><legend>Room amenities</legend>{amenities.map(option=><label key={option.id} className="check"><input type="checkbox" name="amenity" value={option.id} defaultChecked={selectedAmenities.includes(option.id)}/>{option.label}</label>)}</fieldset><button className="button dark">Save gallery and amenities</button>
 </form></>;
}
