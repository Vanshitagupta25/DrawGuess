const crypto = require('crypto');
const Room = require('./Room');

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

class RoomManager {
  constructor(io) {
    this.io = io;
    this.rooms = new Map();
  }

  generateCode() {
    for (let attempt = 0; attempt < 50; attempt++) {
      const code = Array.from({ length: 5 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
      if (!this.rooms.has(code)) return code;
    }
    throw new Error('Could not generate a unique room code');
  }

  create() {
    const code = this.generateCode();
    const room = new Room({ code, io: this.io, onEmpty: (c) => this.remove(c) });
    this.rooms.set(code, room);
    return room;
  }

  get(code) {
    return this.rooms.get(String(code ?? '').trim().toUpperCase());
  }

  remove(code) {
    this.rooms.delete(code);
    console.log(`[rooms] ${code} closed (${this.rooms.size} open)`);
  }
}

module.exports = RoomManager;
