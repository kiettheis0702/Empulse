/* Only the approved fast mix. Keep the original pages, camera, symbols and palette. */
(() => {
  if(!window.EMotion)return;
  const {id,n,plate,root,one,all,ease,at}=EMotion;
  root.classList.add('readable');
  if(id==='luu10'){
    const answer=one('.cbig .cs');
    answer.innerHTML='Chỉ <b>một</b> thôi. Diện tích tam giác.';
    const q=at('Chỉ một',1.95);
    VG.addSeek(t=>{answer.style.opacity=ease(t,q-.12,q+.1)});
  }
  if(id==='l1'){
    const [a,b]=all('.cbig'),start=at('Khối chóp',2.2);
    a.style.animation=b.style.animation='none';
    VG.addSeek(t=>{
      a.style.opacity=1-ease(t,start-.3,start-.1);
      b.style.opacity=ease(t,start-.1,start+.12);
    });
  }
  if(id==='m4'){
    one('.mbx .lb').textContent='Simpson · Diện tích lát cắt là đa thức bậc ≤ 3 theo độ cao';
    one('.mbx .lb').style.cssText='font-size:2.55rem;line-height:1.25;letter-spacing:0;text-transform:none';
  }
  if(id==='tong')one('.h1').style.fontSize='5.65rem';
  if(id==='cta')one('.c3').textContent='Nhắn tin để được tư vấn.';
  if(!plate)return;
  const derivation={
    1:'Diện tích theo đáy, chiều cao và góc',
    3:'Ba cạnh bằng nhau, mỗi góc $60^\\circ$',
    8:'Hai tam giác cùng chiều cao $h$',
    9:'Hai đường chéo chia hình thành bốn tam giác',
    11:'Góc $n^\\circ$ hoặc $\\alpha$ radian',
    13:'Vành khuyên = đĩa lớn trừ đĩa nhỏ',
    18:'Hai phần ba diện tích hình chữ nhật',
    19:'$x_1, x_2$ là hoành độ hai giao điểm',
    20:'Lấy hiệu hai hàm bậc hai',
    21:'Một cánh nằm giữa hai cung parabol',
    22:'Mỗi góc cắt đi ⅓ diện tích tam giác nhỏ',
    23:'Dùng diện tích hai đáy và mặt cắt giữa',
    24:'Cắt song song đáy, diện tích $B$',
    25:'Ba kích thước $a$, $b$, $c$ vuông góc từng đôi',
    28:'Bốn mặt là các tam giác đều cạnh $a$',
    29:'Ghép hai chóp tứ giác đều chung đáy',
    30:'Dùng mặt cắt giữa song song hai đáy',
    32:'Diện tích đáy nhân chiều cao',
    33:'⅓ thể tích trụ cùng đáy và chiều cao',
    34:'$R, r$ là bán kính hai đáy, $h$ là chiều cao',
    35:'Đáy elip có diện tích $B=\\pi ab$',
    37:'Một đáy co về một điểm',
    38:'Cắt khối cầu bằng hai mặt phẳng song song',
    41:'Diện tích lát cắt tăng đều từ đỉnh đến đáy',
    42:'Diện tích lát cắt là hàm bậc hai theo $y$',
    43:'Chọn hướng cắt để được tam giác',
    44:'Lấy nửa khối trụ trừ đi khối nêm',
    45:'Cắt song song với cả hai trục',
    46:'Cộng thể tích hai trụ rồi trừ phần giao',
    48:'Diện tích đáy nhân chiều cao trung bình',
    49:'Lát cắt là đĩa tròn bán kính $|y|$',
    51:'Giao tuyến là đường cong Viviani',
    52:'Ở giữa là đĩa tròn, gần đỉnh là hình vuông',
    53:'Lát cắt là đĩa tròn hoặc vành khuyên',
    54:'Quay đường sao quanh trục $Ox$',
    55:'Quay miền giọt nước quanh trục $Ox$',
    56:'Quay miền dưới một vòm quanh $Ox$',
    57:'Nhân ba tỉ số trên ba cạnh xuất phát từ S',
    58:'Tâm cách đều bốn mặt của tứ diện'
  };
  if(derivation[n])one('.pfrom').innerHTML=ST.md(derivation[n]);
  const notes={
    1:['$r, R$ là bán kính nội và ngoại tiếp.'],
    6:['$a$ là cạnh, $d$ là đường chéo.'],
    7:['$d_1$, $d_2$ là hai đường chéo.'],
    9:['$\\varphi$ là góc giữa hai đường chéo.'],
    10:['$AC \\perp BD$ tại $O$.'],
    11:['Đổi đơn vị góc bằng $\\alpha=n\\pi/180$.'],
    13:['Hai đường tròn đồng tâm. Nếu $AB$ tiếp xúc đường tròn nhỏ thì $S=\\pi AB^2/4$.'],
    16:['$AN=AP=d\\le a/2$. Bán kính mỗi cung bằng $d/\\sqrt{3}$.'],
    18:['$D$ là độ dài dây, $h$ là chiều cao.'],
    19:['Parabol $y=ax^2+bx+c$, với $x_1<x_2$.'],
    20:['Hai đồ thị $y=a_i x^2+b_i x+c_i$ cắt nhau tại hai hoành độ $x_1<x_2$.'],
    21:['Gốc $O$ ở tâm. Hai cung $y=2x^2/a$ và $x=2y^2/a$.'],
    22:['Ba góc bo đều. Tiếp điểm $N,P$ có $AN=AP=d\\le a/2$.'],
    23:['Đa diện lồi có mọi đỉnh trên hai đáy song song. $M$ là diện tích lát cắt giữa.'],
    24:['$B$ là diện tích đáy.','$h$ là chiều cao.'],
    28:['$a$ là độ dài mỗi cạnh.'],
    31:['Đáy $a\\times b$, mái cao $h$. Sống mái dài $c$ song song cạnh $a$.'],
    35:['$a,b$ là hai bán trục của elip.'],
    37:['Chỏm cao $h$ trên mặt cầu bán kính $R$.'],
    38:['$h$ là khoảng cách giữa hai đáy bán kính $r_1,r_2$.'],
    39:['Trục lỗ trụ đi qua tâm cầu.'],
    41:['$r$ là bán kính đáy, $h$ là chiều cao.'],
    43:['Cắt qua đường kính đáy, góc nghiêng $0<\\alpha<90^\\circ$.'],
    45:['Hai trụ cùng bán kính, trục vuông góc, giữ trọn phần giao.'],
    46:['Cùng bán kính, trục vuông góc, giao trọn.'],
    48:['$h_1,h_2$ là hai chiều cao cực trị.'],
    49:['$x_1<x_2$ là hai nghiệm của $ax^2+bx+c=0$.'],
    51:['Trụ bán kính $R/2$ xuyên hết cầu. Tâm cầu cách trục $R/2$.'],
    52:['Ba trụ cùng bán kính. Ba trục đồng quy và đôi một vuông góc.'],
    53:['Quay quanh $Ox$, phần lõm tạo lỗ.'],
    54:['$a>0$, $0\\le t\\le 2\\pi$.'],
    55:['$0\\le x\\le h$.'],
    56:['$a$ là bán kính bánh xe, $0\\le t\\le 2\\pi$.'],
    57:["$A', B', C'$ lần lượt thuộc $SA, SB, SC$."],
    58:['$V$ là thể tích, $S_{tp}$ là diện tích toàn phần.']
  };
  if(notes[n])all('.pnote').forEach((e,i)=>{
    if(notes[n][i])e.innerHTML=ST.md(notes[n][i]);else e.remove();
  });
  const eq=s=>ST.tex(s),info=one('.pci');
  if(n===1){
    info.innerHTML='<p class="pr hl strongeq">'+eq('2S=a h_a=b h_b=c h_c')+'</p>'+
      '<p class="pr">'+eq('2S=ab\\sin C=bc\\sin A=ac\\sin B')+'</p>'+
      '<p class="pr">'+eq('S=pr=\\tfrac{abc}{4R},\\quad p=\\tfrac{a+b+c}{2}')+'</p>'+
      '<p class="pr">'+eq('S=\\sqrt{p(p-a)(p-b)(p-c)}')+'</p><p class="pnote">'+ST.md(notes[1][0])+'</p>';
  }
  if(n===32||n===33){
    const cone=n===33;
    info.innerHTML='<div class="pl">Thể tích</div><p class="pr hl strongeq">'+eq(cone?'V=\\tfrac{1}{3}\\pi r^2h':'V=\\pi r^2 h')+'</p>'+
     '<div class="pl">Diện tích xung quanh và toàn phần</div>'+
     '<p class="pr">'+eq(cone?'S_{xq}=\\pi r\\ell,\\quad S_{tp}=\\pi r(\\ell+r)':'S_{xq}=2\\pi rh,\\quad S_{tp}=2\\pi r(h+r)')+'</p>'+
     '<p class="pnote">'+ST.md(cone?'$B=\\pi r^2$, đường sinh $\\ell=\\sqrt{h^2+r^2}$.':'Đáy $B=\\pi r^2$, đường sinh $\\ell=h$.')+'</p>';
    one('.pr.hl').style.marginBottom='1.8rem';
  }
  if([2,13,19,24,34,39,57,58].includes(n)){
    const tag=one('.pr.hl');
    if(tag)tag.style.marginBottom=n===19?'3.25rem':'1.4rem';
  }
  // Echo the measured term when spoken without moving a label off its vertex.
  const pulse={8:['chiều cao','h'],13:['A B','AB'],18:['chiều cao','h'],24:['bê','B'],32:['e rờ','r'],33:['chiều cao','h'],34:['lớn','R','nhỏ','r'],35:['a bê','ab'],48:['hai chiều cao','h1 h2'],58:['bán kính','r']};
  if(pulse[n]){
    const cues=pulse[n],labels=all('.pf svg text');
    VG.addSeek(t=>{
      for(const l of labels){
        let hit=false;
        for(let i=0;i<cues.length;i+=2){
          const a=at(cues[i],-10);
          if(cues[i+1].includes(l.textContent)&&t>=a-.12&&t<=a+.63)hit=true;
        }
        l.style.fill=hit?'#ffcf67':'';
      }
    });
  }
})();
