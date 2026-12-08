import type { Question } from './questions';

export const week01Questions: Record<string, Question[]> = {
  'hardware-and-headsets': [
    {id:1,type:'single',prompt:'What is the main purpose of a headset lens?',options:['To shape light from a nearby display for the eye','To measure controller position','To store the 3D scene'],correct:[0],explanation:'The optics shape and magnify the display image seen by the wearer.'},
    {id:2,type:'single',prompt:'What does IPD describe?',options:['Distance between the centers of the pupils','Display refresh rate','Time between motion and pixels'],correct:[0],explanation:'Matching the wearer’s interpupillary distance helps align the images and optics.'},
    {id:3,type:'multiple',prompt:'Which factors should be considered when choosing a headset for training?',options:['Comfort and fit','Tracking and input','Device access and maintenance','Only the largest advertised resolution'],correct:[0,1,2],explanation:'A task fit decision considers the people, tracking, interaction, and practical operation.'},
    {id:4,type:'boolean',prompt:'A high display refresh rate guarantees the application will deliver every frame on time.',options:['True','False'],correct:[1],explanation:'Display capability and actual application frame timing are different.'},
  ],
  'tracking-and-degrees-of-freedom': [
    {id:1,type:'single',prompt:'What does 6DoF add to rotation tracking?',options:['Movement along three position axes','More audio channels','A second display'],correct:[0],explanation:'6DoF includes X, Y, and Z translation as well as pitch, yaw, and roll.'},
    {id:2,type:'single',prompt:'Why can inertial tracking alone drift over time?',options:['Small measurement errors accumulate','The display has two views','The user is wearing headphones'],correct:[0],explanation:'Integrating noisy motion measurements can accumulate error.'},
    {id:3,type:'scenario',prompt:'A tracked cube stays at the same room location while you move. What changes?',options:['Its coordinates relative to your view','Its saved room position','The number of its corners'],correct:[0],explanation:'The view transform changes as the headset moves, even if the cube remains fixed in room space.'},
    {id:4,type:'multiple',prompt:'Which conditions can make visual tracking harder?',options:['A blank wall','Poor light','Reflections','Visible textured features'],correct:[0,1,2],explanation:'Reliable visual features are harder to find on blank, dark, or reflective surfaces.'},
  ],
  'how-virtual-reality-works': [
    {id:1,type:'single',prompt:'Which sequence best describes a VR frame?',options:['Sense pose, update scene, render eye views, display','Display, guess pose, stop rendering','Render once and reuse forever'],correct:[0],explanation:'The application repeats sensing, updating, rendering, and display as the user moves.'},
    {id:2,type:'single',prompt:'What is motion-to-photon latency?',options:['Time from movement to its visible update','Distance between headset lenses','Number of polygons in the room'],correct:[0],explanation:'It measures the delay before a movement is reflected in the displayed image.'},
    {id:3,type:'boolean',prompt:'A scene can render at a good average frame rate while still having uncomfortable timing spikes.',options:['True','False'],correct:[0],explanation:'Uneven frame delivery can be noticeable even when the average appears acceptable.'},
    {id:4,type:'scenario',prompt:'A team reduces scene geometry. What would show whether this helped the application?',options:['Profile frame timing on the target device','Assume fewer polygons always improve comfort','Change the headset color'],correct:[0],explanation:'Measured frame timing shows whether the change addresses the actual bottleneck.'},
  ],
  'how-augmented-reality-works': [
    {id:1,type:'single',prompt:'What does an AR anchor represent?',options:['A location for virtual content in the tracking system’s spatial map','A new display pixel','A speaker direction'],correct:[0],explanation:'Anchors help keep digital content associated with a chosen physical location.'},
    {id:2,type:'single',prompt:'Why does an AR object appear to slide when a phone moves?',options:['Pose or registration may be unstable','The object has a name','The app uses two fonts'],correct:[0],explanation:'The view needs a reliable camera pose and anchor to keep the object aligned.'},
    {id:3,type:'multiple',prompt:'Which capabilities can support convincing AR placement?',options:['Surface estimation','Depth or occlusion information','Lighting estimation','Ignoring tracking loss'],correct:[0,1,2],explanation:'Geometry, depth, and lighting help content fit the physical scene.'},
    {id:4,type:'scenario',prompt:'The app cannot find a surface. What should it do?',options:['Give clear guidance and allow retry','Pretend placement is exact','Hide all controls permanently'],correct:[0],explanation:'A recoverable flow helps users understand and respond to tracking limits.'},
  ],
  'human-perception-and-immersion': [
    {id:1,type:'single',prompt:'Which depth cue comes from different views in the two eyes?',options:['Binocular disparity','Refresh rate','Controller vibration'],correct:[0],explanation:'The difference between eye images provides binocular disparity.'},
    {id:2,type:'single',prompt:'Which statement best describes presence?',options:['A person’s reported sense of being in the mediated place','The headset resolution alone','The number of virtual objects'],correct:[0],explanation:'Presence is an experience that must be assessed with people, not inferred from one specification.'},
    {id:3,type:'multiple',prompt:'Which choices can make XR more accessible?',options:['Alternative input methods','Text for essential audio','Adjustable interaction timing','Requiring everyone to stand'],correct:[0,1,2],explanation:'The experience should support different abilities and situations.'},
    {id:4,type:'scenario',prompt:'A participant reports dizziness during a test. What is the appropriate response?',options:['Stop the session and record the event','Ask them to continue to finish the data','Increase artificial camera motion'],correct:[0],explanation:'Respect the participant’s comfort and stop the session.'},
  ],
  'weekly-review': [
    {id:1,type:'scenario',prompt:'Which task is a strong first candidate for AR?',options:['Putting instructions beside physical equipment','Comparing many long text documents','Replacing every spreadsheet'],correct:[0],explanation:'AR is useful when information needs to relate directly to a physical object or place.'},
    {id:2,type:'single',prompt:'Which is a testable research question?',options:['Does an AR guide reduce assembly errors compared with paper instructions?','Is XR always better?','Which headset looks newest?'],correct:[0],explanation:'The first question defines an intervention, comparison, task, and measurable outcome.'},
    {id:3,type:'multiple',prompt:'A credible XR evaluation should consider which of these?',options:['Task outcome','Tracking reliability','Comfort and accessibility','Only visual novelty'],correct:[0,1,2],explanation:'Technical performance and human outcomes both matter.'},
    {id:4,type:'boolean',prompt:'A hypothesis is a prediction to test, not a finding to assume.',options:['True','False'],correct:[0],explanation:'A study must gather evidence before drawing a conclusion.'},
  ],
};
