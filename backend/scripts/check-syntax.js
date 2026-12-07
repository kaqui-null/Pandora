const fs=require('fs'), path=require('path'), cp=require('child_process');
const root=path.resolve(__dirname,'..','src');

function walk(dir){
    for(const item of fs.readdirSync(dir,{withFileTypes:true})){
        const p=path.join(dir,item.name);
        if (item.isDirectory()) walk(p);
        else if (item.name.endsWith('.js')){
            try {
                cp.execFileSync(process.execPath,['--check',p],{stdio:'pipe'});
                console.log('OK',path.relative(root,p));
            } catch (e) {
                console.error('ERRO',p,e.stderr?.toString()||e.message);
                process.exitCode=1;
            }
        }
    }
}

walk(root);
