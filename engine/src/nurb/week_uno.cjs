/* One pretend week for a program on an Arduino Uno or Nano, in a process of its own: what week_run.py is for the other boards.

`weeks.py` hands it a line of JSON: the very bytes that go on the chip, what is on each pin, and what happens when. They run
on a pretend chip (avr8js), and it answers with what the motors did, and nothing else.

A week is ten million million steps of this chip, and nearly all of them wait. So waiting is skipped, the way the chip itself
counts it: its clock is a number in memory that goes up at every overflow of a timer, and here it goes up by many at once. That
is done only when the program looks at the clock or calls delay(), and by a few thousandths of a second while a motor runs or a
button has just moved. What a motor does is therefore as exact as on the board.

The program can't reach out of the chip: its bytes are only numbers here. Node is started without files, network or other programs. */
"use strict";
const { CPU } = require("./avr8js/cpu/cpu.js");
const { avrInstruction } = require("./avr8js/cpu/instruction.js");
const { AVRIOPort, portBConfig, portCConfig, portDConfig } = require("./avr8js/peripherals/gpio.js");
const { AVRTimer, timer0Config } = require("./avr8js/peripherals/timer.js");
const { AVRADC, adcConfig } = require("./avr8js/peripherals/adc.js");
const { AVREEPROM, EEPROMMemoryBackend } = require("./avr8js/peripherals/eeprom.js");
const { AVRUSART, usart0Config } = require("./avr8js/peripherals/usart.js");
const fs = require("node:fs");

const DAY = 86400, HZ = 16e6, OVERFLOW = 1024e-6;
const CPU_SECONDS = 600; // of the computer's time, for one case
const FINE = 0.005, COARSE = 1.0; // seconds skipped at a time
const QUIET = 160000; // steps without a look at the clock, after which the program only waits for something from outside
const SP = 0x5d, SREG = 0x5f, WDTCSR = 0x60;
const PORTS = { B: { PIN: 0x23, DDR: 0x24, PORT: 0x25 }, C: { PIN: 0x26, DDR: 0x27, PORT: 0x28 }, D: { PIN: 0x29, DDR: 0x2a, PORT: 0x2b } };
// The pins analogWrite() works on: the register and bit that hand the pin to a timer, and how far on it is.
const PWM = { D3: [0xb0, 0x20, [0xb4]], D11: [0xb0, 0x80, [0xb3]], D5: [0x44, 0x20, [0x48]], D6: [0x44, 0x80, [0x47]], D9: [0x80, 0x80, [0x88, 0x89]], D10: [0x80, 0x20, [0x8a, 0x8b]] };
const TIMSK1 = 0x6f;

class Stop extends Error {}

class Week {
  constructor(job) {
    this.job = job;
    this.t = 0;
    this.end = job.days * DAY;
    this.events = job.events; // [seconds, what, ...], in order
    this.motors = {};
    for (const [name, ml] of Object.entries(job.motors)) this.motors[name] = { on: false, since: 0, runs: [], ml, by: new Set() };
    this.soil = 0.3;
    this.glass = job.glass;
    this.at = 0;
    this.feels = "air";
    this.wire = true;
    this.pressed = new Set();
    this.moved = -1e9; // when a button was last pressed or let go
    this.cutRunning = this.cutSaving = null;
    this.cutAt = Infinity;
    this.level = [];
    this.stops = [];
    this.restarts = this.bitten = 0;
    this.n = 0;
    this.memory = new EEPROMMemoryBackend(1024);
    const erase = this.memory.eraseMemory.bind(this.memory);
    this.memory.eraseMemory = (at) => {
      erase(at);
      if (this.cutSaving !== null) {
        this.cutSaving = null;
        this.cutAt = this.t;
      }
    };
  }

  // ---- the pot, the glass and what is wrong this time

  settle() {
    const long = this.t - this.at;
    this.at = this.t;
    if (long <= 0) return;
    let flow = 0;
    for (const m of Object.values(this.motors)) if (m.on) flow += m.ml;
    const came = Math.min(this.glass, flow * long);
    this.glass -= came;
    this.soil = Math.min(1, Math.max(0, this.soil - (long / DAY) * this.job.dries + came / this.job.pot));
  }

  happens([, what, arg]) {
    this.settle();
    if (what === "press" || what === "release") {
      this.pressed[what === "press" ? "add" : "delete"](arg);
      this.moved = this.t;
    } else if (what === "feels") this.feels = arg;
    else if (what === "level") this.level.push([Math.round(this.soil * 1000) / 1000, Math.round(this.glass)]);
    else if (what === "fill") this.glass = 300;
    else if (what === "wire") this.wire = false;
    else if (what === "cut") this.cutAt = this.t;
    else if (what === "cut_running") this.cutRunning = arg;
    else if (what === "cut_saving") this.cutSaving = arg;
    this.inputs();
  }

  noise() {
    return this.job.noise[(this.n = (this.n + 1) % this.job.noise.length)];
  }

  /** Volts on a pin that measures. */
  volts(pin) {
    const does = this.job.pins[pin];
    if (!does || !does.water || !this.wire) return 2.5 + this.noise() * 250; // nothing holds it, so it wanders
    this.settle();
    const wet = { air: 0, water: 1 }[this.feels] ?? this.soil;
    return does.water.dry + (does.water.wet - does.water.dry) * (wet + this.noise());
  }

  turn(motor, on) {
    if (on === motor.on) return;
    this.settle();
    motor.on = on;
    if (on) {
      motor.since = this.t;
      if (this.cutRunning !== null) {
        this.cutAt = this.t + this.cutRunning;
        this.cutRunning = null;
      }
    } else {
      motor.runs.push([motor.since, this.t - motor.since]);
      if (motor.runs.length > this.job.most_runs) throw new Stop("switches a motor more often than nurb can follow");
    }
  }

  get running() {
    for (const m of Object.values(this.motors)) if (m.on) return this.t - m.since;
    return null;
  }

  // ---- time

  /** Up to this moment, with all that happens on the way. False when the board is off or started again at the end of it. */
  until(to) {
    for (;;) {
      const next = Math.min(this.events.length ? this.events[0][0] : Infinity, this.cutAt, this.dog, this.end);
      if (next > to) break;
      this.t = Math.max(this.t, next);
      if (this.t >= this.end) return (this.over = "end"), false;
      if (this.t >= this.cutAt) return (this.over = "cut"), false;
      if (this.t >= this.dog) return (this.over = "dog"), false;
      this.happens(this.events.shift());
    }
    this.t = to;
    return true;
  }

  /** What has passed by the chip's own steps. */
  count() {
    const now = this.cpu.cycles;
    const to = this.t + (now - this.counted) / HZ;
    this.counted = now;
    return this.until(to);
  }

  /** Skip some seconds: the timer's overflows that were in them are added to the clock in the program's memory, as its own
   * interrupt does it (wiring.c): a millisecond each, and 24 thousandths more that it saves up. */
  skip(seconds) {
    const { millis, overflows, fract } = this.job.where, d = this.cpu.dataView;
    const from = this.t, going = this.until(from + Math.ceil(seconds / OVERFLOW) * OVERFLOW);
    const k = Math.round((this.t - from) / OVERFLOW);
    if (overflows) d.setUint32(overflows, d.getUint32(overflows, true) + k, true);
    if (millis) {
      const f = (fract ? this.cpu.data[fract] : 0) + 3 * k;
      d.setUint32(millis, d.getUint32(millis, true) + k + Math.floor(f / 125), true);
      if (fract) this.cpu.data[fract] = f % 125;
    }
    this.counted = this.cpu.cycles;
    this.lately = this.cpu.cycles;
    return going;
  }

  /** How much may be skipped now without missing anything. */
  step() {
    const on = this.running;
    let long = COARSE;
    if (on !== null) long = on < 120 ? FINE : on < 7200 ? 0.25 : COARSE;
    if (this.t - this.moved < 1.5) long = Math.min(long, FINE);
    if (this.dog < Infinity) long = Math.min(long, this.bites / 4);
    const next = Math.min(this.events.length ? this.events[0][0] : Infinity, this.cutAt);
    return Math.max(OVERFLOW, Math.min(long, next - this.t + OVERFLOW));
  }

  // ---- the board

  boot() {
    const program = new Uint16Array(0x4000).fill(0xffff);
    new Uint8Array(program.buffer).set(this.job.image);
    const cpu = (this.cpu = new CPU(program, 2048));
    for (let i = 0x100; i < cpu.data.length; i++) cpu.data[i] = (i * 73 + this.restarts * 31) & 255; // memory holds anything as a board starts
    this.ports = { B: new AVRIOPort(cpu, portBConfig), C: new AVRIOPort(cpu, portCConfig), D: new AVRIOPort(cpu, portDConfig) };
    new AVRTimer(cpu, timer0Config);
    new AVREEPROM(cpu, this.memory);
    const usart = new AVRUSART(cpu, usart0Config, HZ);
    Object.defineProperty(usart, "cyclesPerChar", { get: () => 32 }); // nobody waits for the cable here
    const adc = new AVRADC(cpu, adcConfig);
    adc.onADCRead = (input) => {
      const pin = input.type === 0 ? `A${input.channel}` : null;
      const raw = Math.floor(((pin ? this.volts(pin) : input.voltage ?? 0) / adc.referenceVoltage) * 1024);
      cpu.addClockEvent(() => adc.completeADCRead(Math.min(1023, Math.max(0, raw))), 26);
    };
    this.dirty = true;
    const outputs = [...Object.values(PORTS).flatMap((p) => [p.PORT, p.DDR]), ...new Set(Object.values(PWM).flatMap(([a, , b]) => [a, ...b]))];
    for (const at of outputs) {
      const hook = cpu.writeHooks[at];
      cpu.writeHooks[at] = (...how) => ((this.dirty = true), hook ? hook(...how) : false);
    }
    // Time is skipped just before the program reads the clock, never between that and what it does with it. The clock is four
    // bytes, read one right after the other.
    this.halt = false;
    let read = -100;
    const ticks = this.job.where.ticks;
    if (this.job.where.millis)
      for (let i = 0; i < 4; i++)
        cpu.readHooks[this.job.where.millis + i] = (at) => {
          const own = cpu.pc >= ticks[0] / 2 && cpu.pc < ticks[1] / 2; // the timer's interrupt reads it to count on
          if (!own && cpu.cycles - read > 24 && !this.halt) {
            this.looked = true;
            if (!this.count() || !this.skip(this.step())) this.halt = true;
            else this.inputs();
          }
          read = cpu.cycles;
          return cpu.data[at];
        };
    this.dog = Infinity;
    this.bites = 0;
    cpu.writeHooks[WDTCSR] = (value) => {
      cpu.data[WDTCSR] = value;
      if (value & 0x40) throw new Stop("sleeps until its watchdog wakes it, and nurb can't pretend that yet");
      this.bites = 0.016 * 2 ** Math.min(9, (value & 7) | ((value & 0x20) >> 2));
      this.dog = value & 8 ? this.t + this.bites : Infinity;
      return true;
    };
    cpu.onWatchdogReset = () => {
      if (this.dog < Infinity) this.dog = this.t + this.bites;
    };
    cpu.writeHooks[TIMSK1] = (value) => {
      if (value) throw new Stop("uses a timer of its own, and nurb can't pretend that yet");
      return false;
    };
    this.counted = this.lately = 0;
    this.looked = false;
    this.inputs();
  }

  bit(pin) {
    const [, port, n] = /^P([BCD])(\d)$/.exec(this.job.ports[pin]);
    return [port, +n];
  }

  isOn(pin) {
    const [port, n] = this.bit(pin), data = this.cpu.data;
    if (!(data[PORTS[port].DDR] & (1 << n))) return false; // let go, and its driver keeps itself off
    if (PWM[pin]) {
      const [at, mask, far] = PWM[pin];
      if (data[at] & mask) return far.some((one) => data[one]);
    }
    return !!(data[PORTS[port].PORT] & (1 << n));
  }

  /** What the program set, for the motors. */
  outputs() {
    this.dirty = false;
    if (!this.count()) return false;
    for (const [pin, does] of Object.entries(this.job.pins))
      for (const name of does.switches ?? []) {
        const motor = this.motors[name];
        motor.by[this.isOn(pin) ? "add" : "delete"](pin);
        this.turn(motor, motor.by.size > 0);
      }
    this.inputs();
    if (this.t >= this.cutAt) return (this.over = "cut"), false; // the power went as the motor came on
    return true;
  }

  /** What is on the pins it reads. A button that nothing pulls up reads anything while nobody presses it. */
  inputs() {
    if (!this.cpu) return;
    for (const pin of this.job.buttons) {
      const [port, n] = this.bit(pin), pulled = this.cpu.data[PORTS[port].PORT] & (1 << n);
      this.ports[port].setPin(n, this.pressed.has(pin) ? false : pulled ? true : this.noise() > 0);
    }
  }

  /** From power on to whatever ends it: "end", "cut", "dog" or "broke". */
  live() {
    this.boot();
    this.over = null;
    const cpu = this.cpu, { delay, bottom } = this.job.where, at = delay ? delay / 2 : -1;
    for (let batch = 1; ; batch++) {
      for (let i = 0; i < 256; i++) {
        if (cpu.pc === at) {
          if (!this.count()) return this.over;
          const ms = cpu.dataView.getUint32(22, true);
          // A loop that looks at the clock may as well be a slow one. One that only counts its delays may not.
          const long = this.looked && this.running === null ? Math.max(ms / 1000, this.step()) : ms / 1000;
          this.looked = false;
          if (ms && !this.skip(long)) return this.over;
          // Its time has passed, so it returns, before its first step.
          const top = cpu.dataView.getUint16(SP, true) + 2;
          cpu.pc = (cpu.data[top - 1] << 8) | cpu.data[top];
          cpu.dataView.setUint16(SP, top, true);
          cpu.cycles += 4;
        }
        avrInstruction(cpu);
        cpu.tick();
        if (this.halt || (this.dirty && !this.outputs())) return this.over;
      }
      if (cpu.dataView.getUint16(SP, true) < bottom) return "broke";
      // It never looks at the clock, and only waits for something from outside.
      if (cpu.cycles - this.lately > (this.running === null ? QUIET : 5 * HZ) && cpu.data[SREG] & 0x80) {
        if (!this.count() || !this.skip(this.step())) return this.over;
        this.inputs();
      }
      if (!(batch % 65536)) {
        const used = process.cpuUsage();
        if (used.user + used.system > CPU_SECONDS * 1e6) throw new Stop("does so much without a pause that a week of it takes too long to try");
        if (process.ppid !== PARENT) process.exit(1); // nurb is gone
      }
    }
  }

  still() {
    for (const motor of Object.values(this.motors)) {
      motor.by.clear();
      this.turn(motor, false);
    }
  }

  week() {
    for (;;) {
      const how = this.live();
      this.t = Math.min(this.t, this.end);
      if (how === "broke") this.stops.push([Math.round(this.t), "error", "its memory ran out"]);
      this.still();
      if (how === "end" || this.t >= this.end) return;
      this.cpu = null;
      this.dog = this.cutAt = Infinity;
      // After a fault like that nobody knows what the chip does. Here it does nothing until somebody pulls the plug.
      if (how === "broke")
        do {
          this.until(Infinity);
          if (this.over === "end") return;
        } while (this.over !== "cut");
      this.cutAt = Infinity;
      this.restarts++;
      if (how === "dog" && ++this.bitten > 40) throw new Stop("keeps starting again, because its watchdog isn't told in time that it is well");
      while (!this.until(this.t + 2)) {
        if (this.over === "end") return;
        this.cutAt = Infinity; // it flickers
      }
    }
  }
}

const PARENT = process.ppid;

function main() {
  let said = Buffer.alloc(0);
  const piece = Buffer.alloc(65536);
  while (!said.length || said[said.length - 1] !== 10) {
    const n = fs.readSync(0, piece, 0, piece.length, null);
    if (!n) return;
    said = Buffer.concat([said, piece.subarray(0, n)]);
  }
  const job = JSON.parse(said.toString("utf8"));
  job.image = Buffer.from(job.image, "base64");
  const w = new Week(job);
  let ended = "over", why = "";
  try {
    w.week();
  } catch (exc) {
    if (!(exc instanceof Stop)) throw exc;
    ended = "cant";
    why = exc.message;
    for (const motor of Object.values(w.motors)) if (motor.on) motor.runs.push([motor.since, w.t - motor.since]), (motor.on = false);
  }
  const round = (value, n) => Math.round(value * 10 ** n) / 10 ** n;
  const motors = {};
  for (const [name, m] of Object.entries(w.motors)) motors[name] = m.runs.slice(0, job.most_runs).map(([at, long]) => [round(at, 4), round(long, 4)]);
  const answer = { case: job.case, ended, why, days: Math.min(w.t, w.end) / DAY, restarts: w.restarts, motors, stops: w.stops.slice(0, 20), soil: w.level.slice(0, 200), sounds: [] };
  fs.writeSync(1, JSON.stringify(answer) + "\n");
}

main();
