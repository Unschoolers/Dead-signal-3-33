import type PhaserAPI from 'phaser';
import { GameController,element } from './application/controller.js';
import { RoomScene } from './presentation/room-scene.js';
declare const Phaser: typeof PhaserAPI;
if(typeof Phaser==='undefined'){element('game').textContent='Phaser n’a pas pu être chargé.';}else{new Phaser.Game({type:Phaser.AUTO,parent:'game',width:1672,height:941,backgroundColor:'#08090b',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[new RoomScene(new GameController())]});}
