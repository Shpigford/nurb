"""A pretend printer on 127.0.0.1:8883. It says what the file trial/printer.json holds, whenever that changes."""
import datetime,json,os,socket,ssl,sys,threading,time
R=os.path.dirname(os.path.abspath(__file__)); SN="01P00A000000001"
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import rsa
if not os.path.exists(R+"/pr.pem"):
    k=rsa.generate_private_key(65537,2048); n=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,SN)]); t=datetime.datetime.now(datetime.timezone.utc)
    c=x509.CertificateBuilder().subject_name(n).issuer_name(n).public_key(k.public_key()).serial_number(1).not_valid_before(t-datetime.timedelta(1)).not_valid_after(t+datetime.timedelta(9)).sign(k,hashes.SHA256())
    open(R+"/pr.pem","wb").write(k.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption())+c.public_bytes(serialization.Encoding.PEM))
ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(R+"/pr.pem")
def rd(s):
    h=s.recv(1)
    if not h: raise EOFError
    n=sh=0
    while True:
        d=s.recv(1)[0]; n+=(d&127)<<sh; sh+=7
        if d<128: break
    b=b""
    while len(b)<n: b+=s.recv(n-len(b))
    return h[0],b
def pk(h,d):
    n=len(d); p=bytearray([h])
    while n>=128: p.append(n%128+128); n//=128
    p.append(n); return bytes(p)+d
def serve(c):
    try:
        s=ctx.wrap_socket(c,server_side=True); rd(s); s.sendall(pk(0x20,b"\0\0")); rd(s); s.sendall(pk(0x90,b"\0\1\0"))
        t=f"device/{SN}/report".encode(); last=None; beat=0
        while True:
            x=open(R+"/printer.json").read()
            if x!=last or time.time()-beat>15:
                s.sendall(pk(0x30,len(t).to_bytes(2,"big")+t+json.dumps({"print":{"command":"push_status",**json.loads(x)}}).encode())); last=x; beat=time.time()
            time.sleep(.5)
    except Exception as e: print("gone",e,flush=True)
l=socket.socket(); l.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); l.bind(("127.0.0.1",8883)); l.listen()
while True: c,_=l.accept(); print("someone",flush=True); threading.Thread(target=serve,args=(c,),daemon=True).start()
