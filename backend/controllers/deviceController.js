const snmp = require('net-snmp');

// Map each device to its IP and OID
const devices = {
  modulator: {
    ip: '192.168.1.101',
    oid: '1.3.6.1.2.1.1.7.0',
  },
  demodulator: {
    ip: '192.168.1.102',
    oid: '1.3.6.1.2.1.1.8.0',
  },
  radyne: {
    ip: '192.168.1.103',
    oid: '1.3.6.1.2.1.1.9.0',
  },
};

exports.sendControlCommand = (req, res) => {
  const { device, action } = req.params;
  const deviceInfo = devices[device.toLowerCase()];

  if (!deviceInfo) {
    return res.status(400).send('Invalid device');
  }

  const { ip, oid } = deviceInfo;
  const value = action === 'on' ? 1 : 0;

  const session = snmp.createSession(ip, 'public');

  const varbinds = [{
    oid,
    type: snmp.ObjectType.Integer,
    value,
  }];

  session.set(varbinds, (error, varbinds) => {
    if (error) {
      console.error(`SNMP error:`, error.toString());
      res.status(500).send('SNMP command failed');
    } else {
      console.log(`SNMP command sent to ${device} (${action})`);
      res.send(`${device} turned ${action}`);
    }
    session.close();
  });
};
