import js from '@eslint/js';
import globals from 'globals';
export default [{...js.configs.recommended,files:['dist/game.js'],languageOptions:{globals:{...globals.browser,Phaser:'readonly'}},rules:{'no-unused-vars':['error',{argsIgnorePattern:'^_'}]}}];
