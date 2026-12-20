/* MJ 宇宙海底自由打捞 v2.0 — Web Audio API 纯代码合成音效引擎（含 67 鱼雷、漏氧、Boss 战音效） */
(function (global) {
  'use strict';

  const AudioEngine = {
    ctx: null,
    muted: false,
    unlocked: false,

    createContextIfNeeded: function () {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      return this.ctx;
    },

    unlock: function () {
      const ctx = this.createContextIfNeeded();
      if (!ctx) return null;
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        try {
          const p = ctx.resume();
          if (p && typeof p.catch === 'function') {
            p.catch(function () {});
          }
        } catch (e) {
          // ignore
        }
      }
      if (!this.unlocked) {
        try {
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          if (typeof src.start === 'function') {
            src.start(0);
          }
          this.unlocked = true;
        } catch (e) {
          // ignore
        }
      }
      return ctx;
    },

    ensureContext: function () {
      if (this.muted) return null;
      const ctx = this.createContextIfNeeded();
      if (!ctx) return null;
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        try {
          const p = ctx.resume();
          if (p && typeof p.catch === 'function') {
            p.catch(function () {});
          }
        } catch (e) {
          // ignore
        }
      }
      return ctx;
    },

    setMuted: function (flag) {
      this.muted = !!flag;
      (this.externalPlaying||[]).forEach(function(a){a.muted=!!flag;});
      if (!this.muted && this.ctx && (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')) {
        this.unlock();
      }
    },

    playTone: function (opts) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + (opts.delay || 0);
      const dur = opts.duration || 0.15;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.freqStart || 440, now);
      if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
        if (opts.exp) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + dur);
        } else {
          osc.frequency.linearRampToValueAtTime(opts.freqEnd, now + dur);
        }
      }
      const vol = opts.volume != null ? opts.volume : 0.14;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.02, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },

    playNoise: function (duration, volume, filterFreq, delay) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq || 900, now);
      filter.Q.setValueAtTime(1.5, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    },

    playParry: function () {
      const now=performance.now();if(this.lastParry && now-this.lastParry<85)return;this.lastParry=now;
      [720,1193,1917,2731].forEach((f,i)=>this.playTone({type:'sine',freqStart:f,freqEnd:f*0.92,duration:0.16+i*0.025,volume:0.045/(i+1),exp:true}));
    },
    playBubble: function () {
      const base = 260 + Math.random() * 180;
      this.playTone({
        type: 'sine',
        freqStart: base,
        freqEnd: base * 1.9,
        duration: 0.09,
        volume: 0.05,
        exp: true
      });
    },

    playBubbleRefill: function () {
      this.playTone({ type: 'sine', freqStart: 420, freqEnd: 880, duration: 0.12, volume: 0.09, exp: true });
      this.playTone({ type: 'sine', freqStart: 620, freqEnd: 1180, duration: 0.12, volume: 0.07, delay: 0.05, exp: true });
    },

    playClawShoot: function () {
      this.playTone({
        type: 'triangle',
        freqStart: 520,
        freqEnd: 170,
        duration: 0.14,
        volume: 0.11,
        exp: true
      });
      this.playNoise(0.09, 0.06, 1600, 0);
    },

    playClawHit: function () {
      this.playTone({
        type: 'square',
        freqStart: 220,
        freqEnd: 460,
        duration: 0.08,
        volume: 0.09
      });
    },

    // 67 鱼雷发射音效（清脆水下推进噗嗖声）
    playTorpedoShoot: function (tier) {
      const base = 360 + (tier || 1) * 45;
      this.playTone({
        type: 'sawtooth',
        freqStart: base * 1.4,
        freqEnd: base * 0.42,
        duration: 0.14,
        volume: 0.10,
        exp: true
      });
      this.playNoise(0.11, 0.08, 1250 + (tier || 1) * 180, 0);
    },

    // 67 鱼雷命中爆炸水花音效
    playTorpedoHit: function (isSplash) {
      this.playNoise(isSplash ? 0.24 : 0.16, isSplash ? 0.15 : 0.11, isSplash ? 520 : 840, 0);
      this.playTone({
        type: 'triangle',
        freqStart: isSplash ? 175 : 240,
        freqEnd: 52,
        duration: isSplash ? 0.22 : 0.15,
        volume: 0.14,
        exp: true
      });
    },

    // 船体挨打 + 喷氧漏气音效
    playHullHit: function () {
      this.playTone({
        type: 'sawtooth',
        freqStart: 190,
        freqEnd: 65,
        duration: 0.22,
        volume: 0.16,
        exp: true
      });
      // 高频漏氧嘶嘶声
      this.playNoise(0.28, 0.12, 2900, 0.04);
    },

    playSonar: function () {
      this.playTone({
        type: 'sine',
        freqStart: 1280,
        freqEnd: 1220,
        duration: 0.55,
        volume: 0.14
      });
      this.playTone({
        type: 'sine',
        freqStart: 1920,
        freqEnd: 1860,
        duration: 0.42,
        volume: 0.06,
        delay: 0.05
      });
    },

    playGunmu: function () {
      this.playNoise(0.28, 0.13, 1400, 0);
      this.playTone({
        type: 'sawtooth',
        freqStart: 370,
        freqEnd: 290,
        duration: 0.17,
        volume: 0.1,
        delay: 0.02
      });
      this.playTone({
        type: 'sawtooth',
        freqStart: 280,
        freqEnd: 135,
        duration: 0.38,
        volume: 0.11,
        delay: 0.19,
        exp: true
      });
    },

    playPickup: function (rarity) {
      const notesByRarity = {
        1: [440, 554],
        2: [523, 659, 784],
        3: [587, 740, 880, 1175],
        4: [659, 830, 987, 1318, 1568]
      };
      const notes = notesByRarity[rarity] || notesByRarity[1];
      const self = this;
      notes.forEach(function (f, idx) {
        self.playTone({
          type: rarity >= 3 ? 'triangle' : 'sine',
          freqStart: f,
          freqEnd: f * 1.01,
          duration: 0.18 + idx * 0.03,
          volume: 0.11,
          delay: idx * 0.065
        });
      });
    },

    playLegendary: function () {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
      const self = this;
      chord.forEach(function (f, i) {
        self.playTone({
          type: i % 2 === 0 ? 'triangle' : 'sine',
          freqStart: f,
          freqEnd: f * 1.015,
          duration: 0.45 + i * 0.06,
          volume: 0.12,
          delay: i * 0.055
        });
      });
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f) {
        self.playTone({
          type: 'sawtooth',
          freqStart: f,
          freqEnd: f,
          duration: 0.85,
          volume: 0.045,
          delay: 0.36
        });
      });
    },

    playPortalEnter: function () {
      const notes = [260, 390, 520, 780];
      const self = this;
      notes.forEach(function (f, i) {
        self.playTone({
          type: 'sine',
          freqStart: f,
          freqEnd: f * 1.35,
          duration: 0.22,
          volume: 0.10,
          delay: i * 0.06,
          exp: true
        });
      });
    },

    playBossSpawn: function () {
      this.playTone({ type: 'sawtooth', freqStart: 120, freqEnd: 58, duration: 0.55, volume: 0.16, exp: true });
      this.playTone({ type: 'square', freqStart: 220, freqEnd: 440, duration: 0.32, volume: 0.10, delay: 0.25 });
      this.playTone({ type: 'sawtooth', freqStart: 330, freqEnd: 660, duration: 0.38, volume: 0.10, delay: 0.42 });
    },

    playBossAttack: function (kind) {
      if (kind === 'laser' || kind === 'snap') {
        this.playTone({ type: 'sawtooth', freqStart: 880, freqEnd: 160, duration: 0.36, volume: 0.13, exp: true });
        this.playNoise(0.22, 0.10, 1800, 0.02);
      } else {
        this.playTone({ type: 'triangle', freqStart: 460, freqEnd: 210, duration: 0.16, volume: 0.09, exp: true });
      }
    },

    playBossDefeat: function () {
      this.playNoise(0.5, 0.15, 600, 0);
      this.playLegendary();
    },

    playRelicUnlock: function () {
      const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
      const self = this;
      notes.forEach(function (f, i) {
        self.playTone({
          type: 'triangle',
          freqStart: f,
          freqEnd: f * 1.02,
          duration: 0.28,
          volume: 0.11,
          delay: i * 0.07
        });
      });
    },

    playSell: function () {
      const notes = [784, 988, 1175, 1568];
      const self = this;
      notes.forEach(function (f, i) {
        self.playTone({
          type: 'sine',
          freqStart: f,
          freqEnd: f * 1.02,
          duration: 0.16,
          volume: 0.12,
          delay: i * 0.055
        });
      });
    },

    playUpgrade: function () {
      const notes = [392, 523, 659, 784, 1046];
      const self = this;
      notes.forEach(function (f, i) {
        self.playTone({
          type: 'triangle',
          freqStart: f,
          freqEnd: f * 1.03,
          duration: 0.18,
          volume: 0.11,
          delay: i * 0.05
        });
      });
    },

    playZap: function () {
      this.playNoise(0.2, 0.16, 2600, 0);
      this.playTone({
        type: 'sawtooth',
        freqStart: 640,
        freqEnd: 110,
        duration: 0.22,
        volume: 0.12,
        exp: true
      });
    },

    playLecture: function () {
      this.playTone({
        type: 'square',
        freqStart: 165,
        freqEnd: 85,
        duration: 0.22,
        volume: 0.15,
        exp: true
      });
      this.playTone({
        type: 'sawtooth',
        freqStart: 420,
        freqEnd: 340,
        duration: 0.14,
        volume: 0.1,
        delay: 0.12
      });
    },

    playEmergency: function () {
      const self = this;
      [0, 0.22, 0.44].forEach(function (d) {
        self.playTone({
          type: 'sawtooth',
          freqStart: 780,
          freqEnd: 460,
          duration: 0.18,
          volume: 0.13,
          delay: d
        });
      });
      this.playNoise(0.6, 0.14, 700, 0.1);
    }
  };

  function handleUnlockGesture() {
    AudioEngine.unlock();
    if (AudioEngine.ctx && AudioEngine.ctx.state === 'running' && AudioEngine.unlocked) {
      global.removeEventListener('touchstart', handleUnlockGesture, true);
      global.removeEventListener('pointerdown', handleUnlockGesture, true);
      global.removeEventListener('mousedown', handleUnlockGesture, true);
      global.removeEventListener('click', handleUnlockGesture, true);
      global.removeEventListener('keydown', handleUnlockGesture, true);
    }
  }

  global.addEventListener('touchstart', handleUnlockGesture, true);
  global.addEventListener('pointerdown', handleUnlockGesture, true);
  global.addEventListener('mousedown', handleUnlockGesture, true);
  global.addEventListener('click', handleUnlockGesture, true);
  global.addEventListener('keydown', handleUnlockGesture, true);

  if (global.document) {
    global.document.addEventListener('WeixinJSBridgeReady', function () {
      AudioEngine.unlock();
    }, false);
    global.document.addEventListener('visibilitychange', function () {
      if (!global.document.hidden && !AudioEngine.muted && AudioEngine.ctx) {
        AudioEngine.unlock();
      }
    });
  }

  AudioEngine.externalPlaying=[];
  AudioEngine.lastPlayed={};
  AudioEngine.playExternal=function(slot,fallback,loop){
    if(this.muted)return null;
    const now=performance.now(), attack=/attack|wave|torpedo|snap/.test(slot);
    if(!loop && now-(this.lastPlayed[slot]||-1000)<(attack?110:180))return null;
    this.lastPlayed[slot]=now;
    const path=global.CUSTOM_ASSETS && global.CUSTOM_ASSETS.sfx[slot];
    if(!path || !this.unlocked){if(fallback)fallback();return null;}
    const self=this,a=new Audio();let failed=false;
    function remove(){self.externalPlaying=self.externalPlaying.filter(v=>v!==a);}
    function fail(){if(failed)return;failed=true;a.pause();remove();if(self.bossBgm===a)self.bossBgm=null;if(fallback&&!self.muted)fallback();}
    a.loop=!!loop;a.volume=loop?.3:attack?.44:.72;
    a.onerror=fail;a.onended=remove;a.src=path;
    if(this.externalPlaying.length>=10){const old=this.externalPlaying.find(v=>!v.loop);if(old){old.pause();this.externalPlaying=this.externalPlaying.filter(v=>v!==old);}}
    this.externalPlaying.push(a);
    try{const p=a.play();if(p)p.catch(fail);}catch(e){fail();}
    return a;
  };
  AudioEngine.stopBossBgm=function(){const a=this.bossBgm;this.bossBgm=null;if(a){a.pause();try{a.currentTime=0;}catch(e){}this.externalPlaying=this.externalPlaying.filter(v=>v!==a);}};
  AudioEngine.startBossBgm=function(){if(!this.bossBgm&&!this.muted)this.bossBgm=this.playExternal('boss_bgm',null,true);};
  const mute=AudioEngine.setMuted;
  AudioEngine.setMuted=function(flag){if(flag){this.stopBossBgm();this.externalPlaying.forEach(a=>{a.pause();try{a.currentTime=0;}catch(e){}});this.externalPlaying=[];}mute.call(this,flag);};
  [['playTorpedoShoot','torpedo_launch'],['playTorpedoHit','torpedo_hit']].forEach(function(pair){const original=AudioEngine[pair[0]];AudioEngine[pair[0]]=function(arg){this.playExternal(pair[1],()=>original.call(this,arg));};});
  ['Spawn','Attack','Defeat'].forEach(function(event){
    const original=AudioEngine['playBoss'+event];
    AudioEngine['playBoss'+event]=function(arg){
      const self=this,id=event==='Attack'?(this.currentBoss||'boss_sun'):(arg||this.currentBoss||'boss_sun');this.currentBoss=id;
      const suffix=event==='Spawn'?'intro':event==='Defeat'?'defeat':arg==='snap'?(id==='boss_sun'?'wave':'snap'):'attack';
      this.playExternal(id+'_'+suffix,function(){original.call(self,arg);});
      if(event==='Spawn')this.startBossBgm();
      if(event==='Defeat')this.stopBossBgm();
    };
  });
  global.MJAudio = AudioEngine;
})(window);
