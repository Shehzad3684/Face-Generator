window.mobilecheck = function() {
  var check = false;
  (function(a){if(/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|ret)|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a.substr(0,4)))check = true})(navigator.userAgent||navigator.vendor||window.opera);
  return check;
}

var make_z = function(max_length, scale) {
    var z = []
    var scale = scale | 2;
    while(z.length < max_length){
      var randomnumber=Math.random() * scale;
      var found=false;
      for(var i=0;i<z.length;i++){
        if(z[i]==randomnumber){found=true;break}
      }
      if(!found)z[z.length]=randomnumber;
    }
    return z;
}

var get_pixels = function() {
    var x = new Array(100);
    var frame = PIXEL.getCurrentFrame();

    for (var i=0;  i < 10;  i++) {
        for (var j=0;  j < 10;  j++) {
            var idx = i*10 + j;
            if (frame[i][j] == "rgba(0, 0, 0, 0)") {
                x[idx] = 0;
            } else {
                x[idx] = ((parseInt(frame[i][j].substring(1,3) ,16)/255*2)-1)/2;
            }
        }
    }
    return x;
}

var recover_pixels = function(x) {
    for (var i=0;  i < 10;  i++) {
        for (var j=0;  j < 10;  j++) {
            var idx = i*10 + j;
            x[idx] = ((x[idx] * 2) + 1) / 2 * 255;
        }
    }
    return x;
}

var draw_pixels = function(x) {
    var frame = PIXEL.getCurrentFrame();

    for (var i=0;  i < 10;  i++) {
        for (var j=0;  j < 10;  j++) {
            var hex = Math.ceil(x[i*10+j]).toString(16);
            PIXEL.setDraw(true);
            PIXEL.doAction(i*20, j*20, "#" + hex + hex + hex);
            PIXEL.setDraw(false);
        }
    }
}

var clip_pixel = function(x){
    if(x>1) return 255;
    else if(x<-1) return 0;
    else return 255*(x+1.0)/2.0;
}

// returns mouse or tap event relative coordinates
function getCoordinates(e) {
    var x, y;

    x = e.offsetX ? e.offsetX : e.pageX - e.target.parentNode.offsetLeft;
    y = e.offsetY ? e.offsetY : e.pageY - e.target.parentNode.offsetTop;

    return {x: x, y: y};
}

var currentColor = "#000000";

// mouse down event callback
function mouseDownCallback(e) {
    PIXEL.setDraw(true);
    var coordinates = getCoordinates(e);

    PIXEL.doAction(coordinates.x, coordinates.y, currentColor);
}

// mouse move event callback
function mouseMoveCallback(e) {
    var coordinates = getCoordinates(e);

    PIXEL.doAction(coordinates.x, coordinates.y, currentColor);
    e.preventDefault();
}

// mouse up event callback
function mouseUpCallback() {
    PIXEL.setDraw(false);
}

$( document ).ready(function() {
    // init the palette first, then seed it with a random z
    var canvas = $("#pixel");
    PIXEL.init(canvas[0], true);

    canvas.mousedown(mouseDownCallback).mousemove(mouseMoveCallback);
    canvas.bind('touchstart', mouseDownCallback).bind('touchmove', mouseMoveCallback);

    $(document).mouseup(mouseUpCallback);
    $(document).bind('touchend', mouseUpCallback);

    // color swatches
    $(".color").click(function() {
        currentColor = $(this).data('color');
        $(".color").removeClass("active");
        $(this).addClass("active");
    });

    // seed the palette with a random z
    draw_pixels(make_z(100, 255));

    // build the generator network
    var layer_defs = [];
    layer_defs.push({type:"input", out_sx:1, out_sy:1, out_depth:100});
    layer_defs.push({type:"deconv", sx:4, filters:512, stride:1, pad:0, bn:true, activation:"relu"});
    layer_defs.push({type:"deconv", sx:4, filters:256, stride:2, pad:1, bn:true, activation:"relu"});
    layer_defs.push({type:"deconv", sx:4, filters:128, stride:2, pad:1, bn:true, activation:"relu"});
    layer_defs.push({type:"deconv", sx:4, filters:64, stride:2, pad:1, bn:true, activation:"relu"});
    layer_defs.push({type:"deconv", sx:4, filters:3, stride:2, pad:1, activation:"tanh"});

    var net = new convnetjs.Net();
    net.makeLayers(layer_defs);

    net.layers[1].fromJSON(layer_0);
    net.layers[3].fromJSON(layer_1);
    net.layers[5].fromJSON(layer_2);
    net.layers[7].fromJSON(layer_3);
    net.layers[9].fromJSON(layer_4);

    var input = new convnetjs.Vol(1, 1, 100, 0.0);

    var draw = function() {
        var z = get_pixels();
        input.w = z;

        var output = net.forward(input);
        var scale = 2;
        var W = output.sx * scale;
        var H = output.sy * scale;

        var canv = document.createElement("canvas");
        canv.width = W;
        canv.height = H;

        var ctx = canv.getContext("2d");
        var g = ctx.createImageData(W, H);

        for(var d=0; d < 3; d++) {
            for(var x=0; x < output.sx; x++) {
                for(var y=0; y < output.sy; y++) {
                    var dval = clip_pixel(output.get(x,y,d));

                    for(var dx = 0; dx < scale; dx++) {
                        for(var dy =0 ;dy < scale; dy++) {
                            var pp = ((W * (y*scale + dy)) + (dx + x*scale)) * 4;
                            g.data[pp + d] = dval;
                            if(d===0) g.data[pp+3] = 255; // alpha channel
                        }
                    }
                }
            }
        }
        ctx.putImageData(g, 0, 0);

        // clicking a generated face copies its z back into the palette
        $(canv).click(function() {
            draw_pixels(recover_pixels(z.slice()));
        });

        $("#images").append(canv);
    }

    $(".draw").click(draw);
    $(".shuffle").click(function() {
        draw_pixels(make_z(100, 255));
        draw();
    });

    // draw one face right away on desktop
    if (!mobilecheck()) {
        draw();
    }
});

// classification challenge, click a face to reveal the answer
document.addEventListener('DOMContentLoaded', function() {
    var faces = document.querySelectorAll('.face');
    for (var i = 0; i < faces.length; i++) {
        faces[i].addEventListener('click', function() {
            this.classList.toggle('revealed');
        });
    }
});
